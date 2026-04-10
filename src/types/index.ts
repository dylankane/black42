export interface EmailSubscription {
  id: string;
  email: string;
  interestedIn: string | null;
  source: string;
  subscribedAt: Date;
  metadata: string | null;
}

export interface ChatLog {
  id: string;
  sessionId: string;
  role: string;
  message: string;
  timestamp: Date;
}
