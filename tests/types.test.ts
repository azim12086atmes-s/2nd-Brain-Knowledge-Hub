/**
 * Tests for Type Definitions
 * Ensures BlockContent and related types are correctly defined
 */

import type { 
  BlockContent, 
  BlockType,
  ViewType,
  EmbeddedViewType,
} from '@/types';
import type { CustomCategory, PageForGraph } from '@/store/graphStore';

describe('BlockType', () => {
  it('should include all expected block types', () => {
    const validTypes: BlockType[] = [
      'paragraph',
      'heading1',
      'heading2',
      'heading3',
      'bulletList',
      'numberedList',
      'todoList',
      'toggle',
      'code',
      'quote',
      'callout',
      'divider',
      'image',
      'video',
      'audio',
      'file',
      'bookmark',
      'embed',
      'database',
      'column',
      'columnList',
      'table',
      'stickyNote',
      'pageEmbed',
      'dynamicChart',
      'group',
    ];

    validTypes.forEach((type) => {
      // TypeScript compilation is the test
      expect(type).toBeDefined();
    });
  });
});

describe('BlockContent Platform Type', () => {
  it('should accept all video platforms', () => {
    const videoPlatforms = ['youtube', 'vimeo', 'loom', 'wistia', 'direct', 'file', 'tiktok', 'instagram'] as const;
    
    videoPlatforms.forEach((platform) => {
      const content: Partial<BlockContent> = {
        platform,
      };
      expect(content.platform).toBe(platform);
    });
  });

  it('should accept all audio platforms', () => {
    const audioPlatforms = ['spotify', 'soundcloud', 'apple-music', 'direct', 'file'] as const;
    
    audioPlatforms.forEach((platform) => {
      const content: Partial<BlockContent> = {
        platform,
      };
      expect(content.platform).toBe(platform);
    });
  });

  it('should include loom as valid platform', () => {
    const content: BlockContent = {
      url: 'https://loom.com/share/abc123',
      platform: 'loom',
      embedUrl: 'https://www.loom.com/embed/abc123',
    };
    
    expect(content.platform).toBe('loom');
  });

  it('should include wistia as valid platform', () => {
    const content: BlockContent = {
      url: 'https://wistia.com/medias/abc123',
      platform: 'wistia',
    };
    
    expect(content.platform).toBe('wistia');
  });
});

describe('BlockContent Recording Types', () => {
  it('should support video recording content', () => {
    const recordingContent: BlockContent = {
      source: 'recorded',
      recordingType: 'video',
      url: '/uploads/video_recording_12345.webm',
      mimeType: 'video/webm',
      duration: 120,
      fileSize: 5242880,
      recordedAt: new Date().toISOString(),
    };

    expect(recordingContent.source).toBe('recorded');
    expect(recordingContent.recordingType).toBe('video');
    expect(recordingContent.mimeType).toBe('video/webm');
  });

  it('should support audio recording content', () => {
    const recordingContent: BlockContent = {
      source: 'recorded',
      recordingType: 'audio',
      url: '/uploads/audio_recording_12345.webm',
      mimeType: 'audio/webm',
      duration: 60,
      fileSize: 1048576,
      recordedAt: new Date().toISOString(),
      transcription: 'This is the transcribed text.',
      transcriptionStatus: 'completed',
    };

    expect(recordingContent.source).toBe('recorded');
    expect(recordingContent.recordingType).toBe('audio');
    expect(recordingContent.transcription).toBeDefined();
    expect(recordingContent.transcriptionStatus).toBe('completed');
  });

  it('should support transcription status values', () => {
    const statuses: Array<BlockContent['transcriptionStatus']> = [
      'pending',
      'processing',
      'completed',
      'failed',
    ];

    statuses.forEach((status) => {
      const content: Partial<BlockContent> = {
        transcriptionStatus: status,
      };
      expect(content.transcriptionStatus).toBe(status);
    });
  });
});

describe('CustomCategory Type', () => {
  it('should have shape property', () => {
    const category: CustomCategory = {
      id: 'cat-1',
      workspaceId: 'ws-1',
      name: 'Projects',
      shape: 'circle',
      color: '#FF5733',
      type: 'custom',
      pageIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expect(category.shape).toBe('circle');
  });

  it('should accept valid shape values', () => {
    const shapes: Array<NonNullable<CustomCategory['shape']>> = [
      'circle',
      'square',
      'diamond',
      'star',
      'hexagon',
    ];
    
    shapes.forEach((shape) => {
      const category: CustomCategory = {
        id: 'cat-1',
        workspaceId: 'ws-1',
        name: 'Test',
        shape,
        color: '#FF5733',
        type: 'custom',
        pageIds: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      expect(category.shape).toBe(shape);
    });
  });

  it('should have pageIds for nodes', () => {
    const category: CustomCategory = {
      id: 'cat-1',
      workspaceId: 'ws-1',
      name: 'Projects',
      color: '#FF5733',
      type: 'custom',
      pageIds: ['page-1', 'page-2'],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expect(category.pageIds).toEqual(['page-1', 'page-2']);
  });
});

describe('ViewType', () => {
  it('should include all expected view types', () => {
    const viewTypes: ViewType[] = [
      'table',
      'board',
      'calendar',
      'gallery',
      'list',
      'timeline',
    ];

    viewTypes.forEach((viewType) => {
      expect(viewType).toBeDefined();
    });
  });
});

describe('EmbeddedViewType', () => {
  it('should include all expected embedded view types', () => {
    const viewTypes: EmbeddedViewType[] = [
      'card',
      'tag',
      'list',
      'gallery',
      'table',
    ];

    viewTypes.forEach((viewType) => {
      expect(viewType).toBeDefined();
    });
  });
});

describe('PageForGraph', () => {
  it('should allow optional icon', () => {
    const pageWithIcon: PageForGraph = {
      id: 'page-1',
      title: 'Test Page',
      icon: '📄',
    };

    const pageWithoutIcon: PageForGraph = {
      id: 'page-2',
      title: 'Test Page 2',
    };

    expect(pageWithIcon.icon).toBe('📄');
    expect(pageWithoutIcon.icon).toBeUndefined();
  });
});

describe('BlockContent Extended Properties', () => {
  it('should support column list configuration', () => {
    const content: BlockContent = {
      columns: [
        { id: 'col-1', width: '50%', blocks: [] },
        { id: 'col-2', width: '50%', blocks: [] },
      ],
    };

    expect(content.columns).toHaveLength(2);
  });

  it('should support emoji for callouts', () => {
    const content: BlockContent = {
      emoji: '💡',
      text: 'This is a callout',
    };

    expect(content.emoji).toBe('💡');
  });

  it('should support alignment', () => {
    const content: BlockContent = {
      text: 'Centered text',
      alignment: 'center',
    };

    expect(content.alignment).toBe('center');
  });

  it('should support page embed configuration', () => {
    const content: BlockContent = {
      pageId: 'page-123',
      viewType: 'card',
      config: {
        showCover: true,
        showIcon: true,
      },
    };

    expect(content.pageId).toBe('page-123');
    expect(content.viewType).toBe('card');
  });
});
