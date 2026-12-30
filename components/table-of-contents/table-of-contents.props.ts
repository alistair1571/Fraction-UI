export interface TableOfContentsProps {
  items: { id: string; label: string; under?: { id: string; label: string }[] }[];
  label?: string;
  offset?: number;
}
