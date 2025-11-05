import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { TagFilterItem } from '@/types/blog';
import { cn } from '@/lib/utils';

export interface TagSectionProps {
  tags: TagFilterItem[];
  selectedTag?: string;
}

export default function TagSection({ tags, selectedTag }: TagSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>태그 목록</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {tags.map((tag) => {
            const isSelected = selectedTag === tag.name || (!selectedTag && tag.id === 'all');
            const href = tag.id === 'all' ? '/' : `?tag=${tag.name}`;

            return (
              <Link href={href} key={tag.id} className="group">
                <div
                  className={cn(
                    'flex items-center justify-between rounded-md p-1.5 text-sm transition-all',
                    isSelected
                      ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                      : 'text-muted-foreground hover:bg-muted-foreground/10 hover:text-foreground'
                  )}
                >
                  <span>{tag.name}</span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs',
                      isSelected ? 'bg-primary-foreground/20' : 'bg-muted'
                    )}
                  >
                    {tag.count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
