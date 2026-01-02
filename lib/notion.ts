// lib/notion.ts
import { Client } from '@notionhq/client';
import type {
  PageObjectResponse,
  PersonUserObjectResponse,
} from '@notionhq/client/build/src/api-endpoints';
import { Post } from '@/types/blog';

import { NotionToMarkdown } from 'notion-to-md';

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});
// 인스턴스 생성
const n2m = new NotionToMarkdown({ notionClient: notion });

interface GetPublishedPostsOptions {
  tag?: string;
}

export const getPostBySlug = async (
  slug: string
): Promise<{
  markdown: string;
  post: Post;
}> => {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_DATABASE_ID!,
    filter: {
      and: [
        {
          property: 'Slug',
          rich_text: {
            equals: slug,
          },
        },
        {
          property: 'Status',
          select: {
            equals: 'Published',
          },
        },
      ],
    },
  });
  const mdBlocks = await n2m.pageToMarkdown(response.results[0].id);
  const { parent } = n2m.toMarkdownString(mdBlocks);

  return {
    markdown: parent,
    post: transformNotionPageToPost(response.results[0] as PageObjectResponse),
  };
};

export async function getPublishedPosts(options?: GetPublishedPostsOptions): Promise<Post[]> {
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!databaseId) {
    throw new Error('NOTION_DATABASE_ID 환경변수가 설정되지 않았습니다');
  }

  const { tag } = options || {};

  // 기본 필터: Published 상태만
  const statusFilter = {
    property: 'Status',
    select: {
      equals: 'Published',
    },
  };

  // 태그 필터가 있고 '전체'가 아닌 경우 AND 조건 추가
  const filter =
    tag && tag !== '전체'
      ? {
          and: [
            statusFilter,
            {
              property: 'Tags',
              multi_select: {
                contains: tag,
              },
            },
          ],
        }
      : statusFilter;

  try {
    const response = await notion.databases.query({
      database_id: databaseId,
      filter,
      sorts: [
        {
          property: 'Date',
          direction: 'descending',
        },
      ],
    });

    // console.log('✅ Query Success! Posts:', response.results.length);

    // 첫 번째 포스트의 properties 구조 확인
    if (response.results.length > 0) {
      const firstPage = response.results[0];
      if ('properties' in firstPage) {
        // console.log('📄 첫 번째 포스트 properties:', JSON.stringify(firstPage.properties, null, 2));
      }
    }

    const posts = response.results
      .filter((page): page is PageObjectResponse => 'properties' in page)
      .map(transformNotionPageToPost);

    // console.log('✅ 변환된 포스트:', JSON.stringify(posts, null, 2));

    return posts;
  } catch (error) {
    // 프로덕션 환경에서는 에러를 로깅하지 않음
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.error('❌ Notion API 호출 중 오류 발생:', error);
      if (error instanceof Error) {
        // eslint-disable-next-line no-console
        console.error('에러 메시지:', error.message);
      }
    }
    return [];
  }
}

function getCoverImage(cover: PageObjectResponse['cover']): string | undefined {
  if (cover?.type === 'external') {
    return cover.external.url;
  }
  if (cover?.type === 'file') {
    return cover.file.url;
  }
  return undefined;
}

function transformNotionPageToPost(page: PageObjectResponse): Post {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties = page.properties as Record<string, any>;

  return {
    id: page.id,
    title: properties.Title?.title?.[0]?.plain_text || '제목 없음',
    description: properties.Description?.rich_text?.[0]?.plain_text,
    slug: properties.Slug?.rich_text?.[0]?.plain_text || page.id,
    tags: properties.Tags?.multi_select?.map((tag: { name: string }) => tag.name) || [],
    author:
      (properties.Author?.people?.[0] as PersonUserObjectResponse)?.name ||
      (properties.Author?.people?.[0] as PersonUserObjectResponse)?.id,
    date: properties.Date?.date?.start,
    modifiedDate: properties['Modified Date']?.date?.start || page.last_edited_time,
    coverImage: getCoverImage(page.cover),
  };
}

export function getTagsWithCount(posts: Post[]) {
  try {
    // reduce를 활용한 태그별 카운트 집계
    const tagCountMap = posts.reduce<Record<string, number>>((acc, post) => {
      if (post.tags && post.tags.length > 0) {
        post.tags.forEach((tag) => {
          acc[tag] = (acc[tag] || 0) + 1;
        });
      }
      return acc;
    }, {});

    // TagFilterItem 형식으로 변환 및 정렬
    const tags = Object.entries(tagCountMap)
      .map(([name, count]) => ({
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // 전체 태그 추가
    return [
      {
        id: 'all',
        name: '전체',
        count: posts.length,
      },
      ...tags,
    ];
  } catch (error) {
    // 프로덕션 환경에서는 에러를 로깅하지 않음
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.error('❌ 태그 목록 조회 중 오류 발생:', error);
    }
    return [
      {
        id: 'all',
        name: '전체',
        count: 0,
      },
    ];
  }
}
