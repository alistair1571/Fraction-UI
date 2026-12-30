export interface FeedbackButtonProps {
  label: string;
  question: string;
  onSend: (feedback: { answer?: string; text: string }) => Promise<boolean>;
  answers?: { value: string; label: string }[];
  thanks?: string;
  opens?: 'up' | 'down';
}
/** How long the thanks stay before it is a button again. */
export const thanksFor = 4000;
export const nothing = 'Write a few words first';
export const refused = 'It was not sent. Try again.';
