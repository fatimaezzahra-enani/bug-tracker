export interface Ticket {
  id?: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  assignee?: string;
}