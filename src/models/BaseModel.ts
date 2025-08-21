import { adminDb } from '../server/firebaseAdmin';

export class BaseModel<T extends { id?: string }> {
  public collectionName: string;
  public collection: FirebaseFirestore.CollectionReference<FirebaseFirestore.DocumentData>;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
    this.collection = adminDb.collection(collectionName);
  }

  async create(data: Omit<T, 'id'>): Promise<T> {
    const docRef = await this.collection.add({
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString()
    });
    const docSnap = await docRef.get();
    return { id: docSnap.id, ...docSnap.data() } as T;
  }

  async findById(id: string): Promise<T | null> {
    const docRef = this.collection.doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) return null;
    return { id: docSnap.id, ...docSnap.data() } as T;
  }

  async findAll(limitCount = 1000): Promise<T[]> {
    let query = this.collection.orderBy('createdAt', 'desc');
    if (limitCount) query = query.limit(limitCount);
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return documents;
  }

  async findByField(field: string, value: any, limitCount = 1000): Promise<T[]> {
    let query = this.collection.where(field, '==', value);
    if (limitCount) query = query.limit(limitCount);
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return documents;
  }

  async findByMultipleFields(conditions: { field: string; operator?: FirebaseFirestore.WhereFilterOp; value: any }[], limitCount = 1000): Promise<T[]> {
    let query: any = this.collection;
    conditions.forEach(condition => {
      const { field, operator = '==', value } = condition;
      query = query.where(field, operator, value);
    });
    if (limitCount) query = query.limit(limitCount);
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return documents;
  }

  async update(id: string, updateData: Partial<T>): Promise<T> {
    const docRef = this.collection.doc(id);
    await docRef.update({ ...updateData, updatedAt: new Date().toISOString() });
    const docSnap = await docRef.get();
    return { id: docSnap.id, ...docSnap.data() } as T;
  }

  async updateById(id: string, updateData: Partial<T>): Promise<T> {
    return this.update(id, updateData);
  }

  async delete(id: string): Promise<{ success: boolean; id: string }> {
    const docRef = this.collection.doc(id);
    await docRef.delete();
    return { success: true, id };
  }

  async deleteById(id: string): Promise<{ success: boolean; id: string }> {
    return this.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    const docRef = this.collection.doc(id);
    const docSnap = await docRef.get();
    return docSnap.exists;
  }

  async count(): Promise<number> {
    const snapshot = await this.collection.get();
    return snapshot.size;
  }

  async createWithId(id: string, data: Omit<T, 'id'>): Promise<T> {
    const docRef = this.collection.doc(id);
    await docRef.set({
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString()
    });
    const docSnap = await docRef.get();
    return { id: docSnap.id, ...docSnap.data() } as T;
  }

  async paginate(pageSize = 10, lastDocId: string | null = null): Promise<{ documents: T[]; hasMore: boolean; lastDocId: string | null }> {
    let query = this.collection.orderBy('createdAt', 'desc').limit(pageSize);
    if (lastDocId) {
      const lastDoc = await this.collection.doc(lastDocId).get();
      query = query.startAfter(lastDoc);
    }
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return {
      documents,
      hasMore: snapshot.size === pageSize,
      lastDocId: documents.length > 0 ? documents[documents.length - 1].id : null
    };
  }

  async search(field: string, searchTerm: string, limitCount = 100): Promise<T[]> {
    const snapshot = await this.collection
      .where(field, '>=', searchTerm)
      .where(field, '<=', searchTerm + '\uf8ff')
      .limit(limitCount)
      .get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return documents;
  }

  async query(queryFn: (collection: FirebaseFirestore.CollectionReference<FirebaseFirestore.DocumentData>) => FirebaseFirestore.Query): Promise<T[]> {
    const query = queryFn(this.collection);
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return documents;
  }

  async findWithPagination(options: {
    limit?: number;
    orderBy?: string;
    orderDirection?: 'asc' | 'desc';
    where?: { field: string; operator: FirebaseFirestore.WhereFilterOp; value: any }[];
    lastDocId?: string | null;
  } = {}): Promise<{ documents: T[]; hasMore: boolean; lastDocId: string | null; total: number }> {
    const {
      limit = 50,
      orderBy = 'createdAt',
      orderDirection = 'desc',
      where = [],
      lastDocId = null
    } = options;
    let query: any = this.collection.orderBy(orderBy, orderDirection);
    if (where && where.length > 0) {
      where.forEach(condition => {
        if (condition.field && condition.operator && condition.value !== undefined) {
          query = query.where(condition.field, condition.operator, condition.value);
        }
      });
    }
    if (lastDocId) {
      const lastDoc = await this.collection.doc(lastDocId).get();
      if (lastDoc.exists) {
        query = query.startAfter(lastDoc);
      }
    }
    query = query.limit(limit);
    const snapshot = await query.get();
    const documents: T[] = [];
    snapshot.forEach(docSnap => {
      documents.push({ id: docSnap.id, ...docSnap.data() } as T);
    });
    return {
      documents,
      hasMore: snapshot.size === limit,
      lastDocId: documents.length > 0 ? documents[documents.length - 1].id : null,
      total: documents.length
    };
  }

  async deleteAlias(id: string): Promise<{ success: boolean; id: string }> {
    return this.deleteById(id);
  }
}

export default BaseModel;
