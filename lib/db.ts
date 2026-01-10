// lib/db.ts - Database connection and query utilities
import { sql } from '@vercel/postgres';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'builder' | 'client' | 'adjudicator';
  name: string;
  company?: string;
  phone?: string;
  created_at: Date;
}

export interface Project {
  id: number;
  builder_id: number;
  client_id: number;
  title: string;
  description?: string;
  total_amount: number;
  status: 'pending' | 'active' | 'completed' | 'disputed' | 'cancelled';
  contract_text?: string;
  simplified_contract?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Stage {
  id: number;
  project_id: number;
  name: string;
  description?: string;
  amount: number;
  stage_order: number;
  status: 'pending' | 'in_progress' | 'review' | 'completed' | 'disputed';
  created_at: Date;
  approved_at?: Date;
  completed_at?: Date;
}

export interface Payment {
  id: number;
  stage_id: number;
  amount: number;
  status: 'pending' | 'held' | 'released' | 'refunded';
  stripe_payment_id?: string;
  paid_at?: Date;
  released_at?: Date;
  created_at: Date;
}

export interface Feedback {
  id: number;
  project_id: number;
  user_id: number;
  stage_id?: number;
  feedback_text: string;
  sentiment?: string;
  sentiment_score?: number;
  ai_analysis?: string;
  created_at: Date;
}

export interface Dispute {
  id: number;
  project_id: number;
  stage_id?: number;
  raised_by: number;
  reason: string;
  status: 'open' | 'under_review' | 'resolved' | 'escalated';
  assigned_to?: number;
  resolution?: string;
  resolved_at?: Date;
  created_at: Date;
}

// Database helper functions
export const db = {
  // User queries
  async getUserByEmail(email: string): Promise<User | null> {
    const result = await sql<User>`
      SELECT * FROM users WHERE email = ${email} LIMIT 1
    `;
    return result.rows[0] || null;
  },

  async getUserById(id: number): Promise<User | null> {
    const result = await sql<User>`
      SELECT * FROM users WHERE id = ${id} LIMIT 1
    `;
    return result.rows[0] || null;
  },

  async createUser(email: string, passwordHash: string, role: string, name: string, company?: string): Promise<User> {
    const result = await sql<User>`
      INSERT INTO users (email, password_hash, role, name, company)
      VALUES (${email}, ${passwordHash}, ${role}, ${name}, ${company || null})
      RETURNING *
    `;
    return result.rows[0];
  },

  // Project queries
  async getProjectsByUser(userId: number, role: string): Promise<Project[]> {
    if (role === 'builder') {
      const result = await sql<Project>`
        SELECT * FROM projects WHERE builder_id = ${userId} ORDER BY created_at DESC
      `;
      return result.rows;
    } else if (role === 'client') {
      const result = await sql<Project>`
        SELECT * FROM projects WHERE client_id = ${userId} ORDER BY created_at DESC
      `;
      return result.rows;
    } else {
      const result = await sql<Project>`
        SELECT * FROM projects WHERE status = 'disputed' ORDER BY created_at DESC
      `;
      return result.rows;
    }
  },

  async getProjectById(id: number): Promise<Project | null> {
    const result = await sql<Project>`
      SELECT * FROM projects WHERE id = ${id} LIMIT 1
    `;
    return result.rows[0] || null;
  },

  async createProject(data: {
    builderId: number;
    clientId: number;
    title: string;
    description: string;
    totalAmount: number;
    contractText: string;
  }): Promise<Project> {
    const result = await sql<Project>`
      INSERT INTO projects (builder_id, client_id, title, description, total_amount, contract_text, status)
      VALUES (${data.builderId}, ${data.clientId}, ${data.title}, ${data.description}, ${data.totalAmount}, ${data.contractText}, 'pending')
      RETURNING *
    `;
    return result.rows[0];
  },

  async updateProjectStatus(id: number, status: string): Promise<void> {
    await sql`
      UPDATE projects SET status = ${status}, updated_at = CURRENT_TIMESTAMP WHERE id = ${id}
    `;
  },

  async updateSimplifiedContract(id: number, simplifiedContract: string): Promise<void> {
    await sql`
      UPDATE projects SET simplified_contract = ${simplifiedContract}, updated_at = CURRENT_TIMESTAMP WHERE id = ${id}
    `;
  },

  // Stage queries
  async getStagesByProject(projectId: number): Promise<Stage[]> {
    const result = await sql<Stage>`
      SELECT * FROM stages WHERE project_id = ${projectId} ORDER BY stage_order ASC
    `;
    return result.rows;
  },

  async getStageById(id: number): Promise<Stage | null> {
    const result = await sql<Stage>`
      SELECT * FROM stages WHERE id = ${id} LIMIT 1
    `;
    return result.rows[0] || null;
  },

  async createStage(data: {
    projectId: number;
    name: string;
    description: string;
    amount: number;
    order: number;
  }): Promise<Stage> {
    const result = await sql<Stage>`
      INSERT INTO stages (project_id, name, description, amount, stage_order, status)
      VALUES (${data.projectId}, ${data.name}, ${data.description}, ${data.amount}, ${data.order}, 'pending')
      RETURNING *
    `;
    return result.rows[0];
  },

  async updateStageStatus(id: number, status: string): Promise<void> {
    await sql`
      UPDATE stages SET status = ${status} WHERE id = ${id}
    `;
  },

  async approveStage(id: number): Promise<void> {
    await sql`
      UPDATE stages 
      SET status = 'completed', approved_at = CURRENT_TIMESTAMP, completed_at = CURRENT_TIMESTAMP 
      WHERE id = ${id}
    `;
  },

  // Payment queries
  async getPaymentsByStage(stageId: number): Promise<Payment[]> {
    const result = await sql<Payment>`
      SELECT * FROM payments WHERE stage_id = ${stageId}
    `;
    return result.rows;
  },

  async createPayment(stageId: number, amount: number): Promise<Payment> {
    const result = await sql<Payment>`
      INSERT INTO payments (stage_id, amount, status, paid_at)
      VALUES (${stageId}, ${amount}, 'held', CURRENT_TIMESTAMP)
      RETURNING *
    `;
    return result.rows[0];
  },

  async releasePayment(stageId: number): Promise<void> {
    await sql`
      UPDATE payments 
      SET status = 'released', released_at = CURRENT_TIMESTAMP 
      WHERE stage_id = ${stageId} AND status = 'held'
    `;
  },

  // Feedback queries
  async createFeedback(data: {
    projectId: number;
    userId: number;
    stageId?: number;
    feedbackText: string;
    sentiment?: string;
    sentimentScore?: number;
    aiAnalysis?: string;
  }): Promise<Feedback> {
    const result = await sql<Feedback>`
      INSERT INTO feedback (project_id, user_id, stage_id, feedback_text, sentiment, sentiment_score, ai_analysis)
      VALUES (${data.projectId}, ${data.userId}, ${data.stageId || null}, ${data.feedbackText}, 
              ${data.sentiment || null}, ${data.sentimentScore || null}, ${data.aiAnalysis || null})
      RETURNING *
    `;
    return result.rows[0];
  },

  async getFeedbackByProject(projectId: number): Promise<Feedback[]> {
    const result = await sql<Feedback>`
      SELECT * FROM feedback WHERE project_id = ${projectId} ORDER BY created_at DESC
    `;
    return result.rows;
  },

  // Dispute queries
  async createDispute(data: {
    projectId: number;
    stageId?: number;
    raisedBy: number;
    reason: string;
  }): Promise<Dispute> {
    const result = await sql<Dispute>`
      INSERT INTO disputes (project_id, stage_id, raised_by, reason, status)
      VALUES (${data.projectId}, ${data.stageId || null}, ${data.raisedBy}, ${data.reason}, 'open')
      RETURNING *
    `;
    
    // Update project status to disputed
    await sql`
      UPDATE projects SET status = 'disputed' WHERE id = ${data.projectId}
    `;
    
    return result.rows[0];
  },

  async getDisputesByProject(projectId: number): Promise<Dispute[]> {
    const result = await sql<Dispute>`
      SELECT * FROM disputes WHERE project_id = ${projectId} ORDER BY created_at DESC
    `;
    return result.rows;
  },

  async getAllOpenDisputes(): Promise<Dispute[]> {
    const result = await sql<Dispute>`
      SELECT * FROM disputes WHERE status IN ('open', 'under_review') ORDER BY created_at ASC
    `;
    return result.rows;
  },

  async resolveDispute(id: number, resolution: string, resolvedBy: number): Promise<void> {
    await sql`
      UPDATE disputes 
      SET status = 'resolved', resolution = ${resolution}, resolved_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `;
  },

  // Photo queries
  async addStagePhoto(data: {
    stageId: number;
    fileUrl: string;
    fileName: string;
    fileType: string;
    uploadedBy: number;
    caption?: string;
  }): Promise<void> {
    await sql`
      INSERT INTO stage_photos (stage_id, file_url, file_name, file_type, uploaded_by, caption)
      VALUES (${data.stageId}, ${data.fileUrl}, ${data.fileName}, ${data.fileType}, ${data.uploadedBy}, ${data.caption || null})
    `;
    
    // Update stage status to review
    await sql`
      UPDATE stages SET status = 'review' WHERE id = ${data.stageId}
    `;
  },

  async getPhotosByStage(stageId: number): Promise<any[]> {
    const result = await sql`
      SELECT * FROM stage_photos WHERE stage_id = ${stageId} ORDER BY uploaded_at DESC
    `;
    return result.rows;
  },

  // Activity log
  async logActivity(userId: number, projectId: number | null, action: string, details?: any): Promise<void> {
    await sql`
      INSERT INTO activity_log (user_id, project_id, action, details)
      VALUES (${userId}, ${projectId}, ${action}, ${JSON.stringify(details || {})})
    `;
  }
};

export default db;