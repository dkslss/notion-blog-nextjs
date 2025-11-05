import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ProfileSection from '@/app/_components/ProfileSection';
import { PostCard } from '@/components/features/blog/PostCard';
import TagSection from '@/app/_components/TagSection';
import ContactSection from './_components/ContactSection';
import Link from 'next/link';
import { getPublishedPosts, getTagsWithCount } from '@/lib/notion';

interface HomeProps {
  searchParams: Promise<{ tag?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  // 쿼리 파라미터에서 선택된 태그 가져오기
  const params = await searchParams;
  const selectedTag = params.tag;

  // Notion에서 블로그 포스트 가져오기 (1번의 API 호출)
  const allPosts = await getPublishedPosts();

  // 가져온 포스트로 태그 목록 생성 (API 호출 없이 계산)
  const tags = getTagsWithCount(allPosts);

  // 선택된 태그로 포스트 필터링
  const posts =
    selectedTag && selectedTag !== '전체'
      ? allPosts.filter((post) => post.tags?.includes(selectedTag))
      : allPosts;

  return (
    <div className="container py-8">
      <div className="grid grid-cols-[200px_1fr_220px] gap-6">
        {/* 좌측 사이드바 */}
        <aside>
          <TagSection tags={tags} selectedTag={selectedTag} />
        </aside>
        <div className="space-y-8">
          {/* 섹션 제목 */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">블로그 목록</h2>
              {selectedTag && (
                <p className="text-muted-foreground mt-1 text-sm">
                  &apos;{selectedTag}&apos; 태그로 필터링 중 ({posts.length}개)
                </p>
              )}
            </div>
            <Select defaultValue="latest">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="정렬 방식 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">최신순</SelectItem>
                <SelectItem value="oldest">오래된순</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 블로그 카드 그리드 */}
          <div className="grid gap-4">
            {posts.length > 0 ? (
              posts.map((post) => (
                <Link
                  href={`/blog/${post.slug || post.id}`}
                  key={post.id}
                  className="block transition-transform hover:scale-[1.01]"
                >
                  <PostCard post={post} />
                </Link>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-muted-foreground text-lg">
                  아직 게시된 블로그 포스트가 없습니다.
                </p>
                <p className="text-muted-foreground mt-2 text-sm">
                  Notion에서 Status를 &apos;Published&apos;로 설정한 포스트를 작성해보세요.
                </p>
              </div>
            )}
          </div>
        </div>
        {/* 우측 사이드바 */}
        <aside className="flex flex-col gap-6">
          <ProfileSection />
          <ContactSection />
        </aside>
      </div>
    </div>
  );
}
