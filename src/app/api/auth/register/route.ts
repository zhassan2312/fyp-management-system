import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcryptjs from "bcryptjs";
import { db } from "@/server/db";
import { createNotification } from "@/lib/actions/notifications";
import { sendWelcomeVerificationEmail, sendAdminNewRegistrationEmail, defaultEmailPreferences } from "@/lib/email";
import crypto from "crypto";

// Comprehensive Zod validation schema for registration
const registerSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address")
    .min(1, "Email is required")
    .max(255, "Email is too long")
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password is too long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters long")
    .max(50, "First name is too long")
    .regex(/^[a-zA-Z\s'-]+$/, "First name contains invalid characters")
    .trim(),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters long")
    .max(50, "Last name is too long")
    .regex(/^[a-zA-Z\s'-]+$/, "Last name contains invalid characters")
    .trim(),
  regNumber: z
    .string()
    .min(3, "Registration number must be at least 3 characters long")
    .max(20, "Registration number is too long")
    .regex(/^[a-zA-Z0-9-]+$/, "Registration number contains invalid characters")
    .trim(),
  department: z
    .string()
    .min(2, "Department must be at least 2 characters long")
    .max(100, "Department name is too long")
    .trim(),
  role: z.enum(["STUDENT", "TEACHER"], {
    errorMap: () => ({ message: "Role must be either STUDENT or TEACHER" }),
  }).optional().default("STUDENT"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

// Type for validated registration data
type RegisterData = z.infer<typeof registerSchema>;

// Function to send notifications to all admins
async function notifyAdminsOfNewRegistration(newUser: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}) {
  try {
    // Get all active admin users
    const admins = await db.user.findMany({
      where: {
        role: "ADMIN",
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    // Create notifications for each admin
    const notificationPromises = admins.map((admin) =>
      createNotification({
        userId: admin.id,
        title: "New Registration Request",
        message: `${newUser.firstName} ${newUser.lastName} (${newUser.email}) has registered as a ${newUser.role.toLowerCase()}. Please review and approve their account.`,
        type: "REGISTRATION_REQUEST",
        link: `/dashboard/admin/profiles`,
      })
    );

    await Promise.all(notificationPromises);
    console.log(`✅ Notifications sent to ${admins.length} admin(s) for new registration: ${newUser.email}`);
  } catch (error) {
    console.error("❌ Failed to notify admins of new registration:", error);
    // Don't throw error here - registration should still succeed even if notifications fail
  }
}

// Function to sanitize input against XSS attacks
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>\"']/g, "") // Remove potentially dangerous characters
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    
    // Sanitize inputs
    const sanitizedBody = {
      ...body,
      email: sanitizeInput(body.email || ""),
      firstName: sanitizeInput(body.firstName || ""),
      lastName: sanitizeInput(body.lastName || ""),
      regNumber: sanitizeInput(body.regNumber || ""),
      department: sanitizeInput(body.department || ""),
    };

    // Validate input data using Zod schema
    const validationResult = registerSchema.safeParse(sanitizedBody);
    
    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors,
        },
        { status: 400 }
      );
    }

    const validatedData: RegisterData = validationResult.data;

    // Check for existing user with the same email
    const existingUserByEmail = await db.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUserByEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists",
          errors: [
            {
              field: "email",
              message: "This email is already registered",
            },
          ],
        },
        { status: 409 }
      );
    }

    // Check for existing user with the same registration number
    const existingProfile = await db.profile.findUnique({
      where: { regNumber: validatedData.regNumber },
    });

    if (existingProfile) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this registration number already exists",
          errors: [
            {
              field: "regNumber",
              message: "This registration number is already in use",
            },
          ],
        },
        { status: 409 }
      );
    }

    // Hash password with salt rounds
    const saltRounds = 12;
    const hashedPassword = await bcryptjs.hash(validatedData.password, saltRounds);

    // Create user and profile in a transaction
    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const result = await db.$transaction(async (tx) => {
      // Create user with isActive: false pending email verification
      const newUser = await tx.user.create({
        data: {
          email: validatedData.email,
          password: hashedPassword,
          role: validatedData.role,
          isActive: false, // Requires email verification and admin approval
          emailVerified: null,
        },
      });

      // Create associated profile with email verification fields and preferences
      const newProfile = await tx.profile.create({
        data: {
          userId: newUser.id,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          regNumber: validatedData.regNumber,
          department: validatedData.department,
          emailVerified: false,
          emailVerificationToken: verificationToken,
          emailVerificationExpires: verificationExpires,
          emailPreferences: defaultEmailPreferences as any, // JSON field
        },
      });

      return { user: newUser, profile: newProfile };
    });

    // Send notifications to admins (async, non-blocking)
    notifyAdminsOfNewRegistration({
      id: result.user.id,
      email: result.user.email,
      firstName: result.profile.firstName,
      lastName: result.profile.lastName,
      role: result.user.role,
    });

    // Send welcome verification email (async, non-blocking)
    try {
      await sendWelcomeVerificationEmail(
        result.user.email,
        result.profile.firstName,
        verificationToken,
        {
          role: result.user.role,
          regNumber: result.profile.regNumber || undefined,
        }
      );
      console.log(`📧 Welcome verification email sent to: ${result.user.email}`);
    } catch (emailError) {
      console.error(`❌ Failed to send welcome email to ${result.user.email}:`, emailError);
      // Don't fail registration if email sending fails
    }

    // Send admin notification email (async, non-blocking)
    try {
      await sendAdminNewRegistrationEmail({
        firstName: result.profile.firstName,
        lastName: result.profile.lastName,
        email: result.user.email,
        role: result.user.role,
        regNumber: result.profile.regNumber || undefined,
        department: result.profile.department || undefined,
        registrationDate: result.user.createdAt,
      });
      console.log(`📧 Admin notification email sent for: ${result.user.email}`);
    } catch (emailError) {
      console.error(`❌ Failed to send admin notification email:`, emailError);
      // Don't fail registration if email sending fails
    }

    // Log successful registration
    console.log(`✅ New user registered: ${result.user.email} (${result.user.role})`);

    // Return success response (excluding sensitive data)
    return NextResponse.json(
      {
        success: true,
        message: "Registration successful! Your account is pending admin approval. You will be notified when your account is activated.",
        data: {
          id: result.user.id,
          email: result.user.email,
          role: result.user.role,
          firstName: result.profile.firstName,
          lastName: result.profile.lastName,
          isActive: result.user.isActive,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("❌ Registration error:", error);

    // Handle specific database errors
    if (error instanceof Error) {
      // Handle Prisma unique constraint violations
      if (error.message.includes("Unique constraint")) {
        return NextResponse.json(
          {
            success: false,
            message: "A user with this information already exists",
            errors: [
              {
                field: "general",
                message: "Email or registration number is already in use",
              },
            ],
          },
          { status: 409 }
        );
      }
    }

    // Generic server error response
    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred during registration. Please try again later.",
        errors: [
          {
            field: "general",
            message: "Internal server error",
          },
        ],
      },
      { status: 500 }
    );
  }
}
