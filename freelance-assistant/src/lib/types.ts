export type ProposalItem = {
  id: string;
  uid: string;
  jobTitle: string;
  jobUrl: string | null;
  source: string | null;
  proposal: string;
  status: 'draft' | 'sent' | 'pending' | 'accepted' | 'rejected';
  followUpAt: string | null; // ISO datetime
  createdAt: string; // ISO
  updatedAt: string; // ISO
};