import { auth } from "@/server/auth";
import { redirect } from "next/navigation";

export default async function TeacherDashboard() {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    redirect("/unauthorized");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
            <p className="text-gray-600">Welcome, {session.user.name}!</p>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Invitations</h3>
            <p className="text-gray-600">Review supervision invitations</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">My Projects</h3>
            <p className="text-gray-600">Projects you're supervising</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Past Projects</h3>
            <p className="text-gray-600">Completed project history</p>
          </div>
        </div>
      </div>
    </div>
  );
}
