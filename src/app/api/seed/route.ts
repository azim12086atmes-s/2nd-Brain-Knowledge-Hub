import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/seed - Seed the database with initial data
export async function POST() {
  try {
    // Check if data already exists
    const existingUser = await db.user.findFirst();
    if (existingUser) {
      return NextResponse.json({
        message: 'Database already seeded',
        user: existingUser,
      });
    }

    // Create a default user
    const user = await db.user.create({
      data: {
        email: 'demo@notion-clone.com',
        name: 'Demo User',
        passwordHash: 'demo', // In production, this would be hashed
        avatar: null,
      },
    });

    // Create a default workspace
    const workspace = await db.workspace.create({
      data: {
        name: 'My Workspace',
        icon: '📚',
        description: 'Personal workspace',
        ownerId: user.id,
      },
    });

    // Add user as workspace member
    await db.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        role: 'owner',
      },
    });

    // Create sample pages
    const pages = [
      {
        title: 'Getting Started',
        icon: '🚀',
        content: 'Welcome to your Notion clone! This is your personal workspace where you can create pages, databases, and organize your content.',
      },
      {
        title: 'Project Ideas',
        icon: '💡',
        content: 'List your project ideas here...',
      },
      {
        title: 'Meeting Notes',
        icon: '📝',
        content: 'Keep track of your meetings...',
      },
    ];

    for (let i = 0; i < pages.length; i++) {
      const pageData = pages[i];
      const page = await db.page.create({
        data: {
          title: pageData.title,
          icon: pageData.icon,
          workspaceId: workspace.id,
          creatorId: user.id,
          order: i,
        },
      });

      // Create initial content block
      await db.block.create({
        data: {
          pageId: page.id,
          type: 'paragraph',
          content: JSON.stringify({ text: pageData.content }),
          properties: JSON.stringify({}),
          order: 0,
        },
      });
    }

    // Create a database page
    const dbPage = await db.page.create({
      data: {
        title: 'Task Manager',
        icon: '✅',
        workspaceId: workspace.id,
        creatorId: user.id,
        order: pages.length,
      },
    });

    // Create a database for tasks
    const taskDatabase = await db.database.create({
      data: {
        pageId: dbPage.id,
        name: 'Tasks',
        description: 'Track your tasks and projects',
        properties: JSON.stringify([
          {
            id: 'title',
            name: 'Task',
            type: 'title',
          },
          {
            id: 'status',
            name: 'Status',
            type: 'select',
            options: [
              { id: 'todo', name: 'To Do', color: 'gray' },
              { id: 'in-progress', name: 'In Progress', color: 'blue' },
              { id: 'done', name: 'Done', color: 'green' },
            ],
          },
          {
            id: 'priority',
            name: 'Priority',
            type: 'select',
            options: [
              { id: 'low', name: 'Low', color: 'gray' },
              { id: 'medium', name: 'Medium', color: 'yellow' },
              { id: 'high', name: 'High', color: 'red' },
            ],
          },
          {
            id: 'dueDate',
            name: 'Due Date',
            type: 'date',
          },
        ]),
      },
    });

    // Create views for the database
    await db.databaseView.createMany({
      data: [
        {
          databaseId: taskDatabase.id,
          name: 'All Tasks',
          type: 'table',
          filters: JSON.stringify([]),
          sorts: JSON.stringify([]),
          visibleProperties: JSON.stringify(['title', 'status', 'priority', 'dueDate']),
          isDefault: true,
        },
        {
          databaseId: taskDatabase.id,
          name: 'Board',
          type: 'board',
          filters: JSON.stringify([]),
          sorts: JSON.stringify([]),
          groupBy: 'status',
          visibleProperties: JSON.stringify(['title', 'priority']),
          isDefault: false,
        },
      ],
    });

    // Create sample entries
    const sampleTasks = [
      { title: 'Design homepage', status: 'done', priority: 'high', dueDate: '2024-01-15' },
      { title: 'Implement authentication', status: 'in-progress', priority: 'high', dueDate: '2024-01-20' },
      { title: 'Write documentation', status: 'todo', priority: 'medium', dueDate: '2024-01-25' },
      { title: 'Fix navigation bug', status: 'in-progress', priority: 'high', dueDate: '2024-01-18' },
      { title: 'Add dark mode', status: 'todo', priority: 'low', dueDate: '2024-01-30' },
    ];

    for (let i = 0; i < sampleTasks.length; i++) {
      const task = sampleTasks[i];
      await db.databaseEntry.create({
        data: {
          databaseId: taskDatabase.id,
          title: task.title,
          properties: JSON.stringify({
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
          }),
          order: i,
          createdById: user.id,
        },
      });
    }

    return NextResponse.json({
      message: 'Database seeded successfully',
      user,
      workspace,
      pagesCount: pages.length + 1, // +1 for database page
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 });
  }
}
