
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

interface Book {
  id: string
  title: string
  author: string
  category: string
  price: number
  description: string
  rating: number
  coverUrl: string
  keywords: string[]
}

interface SearchArguments {
  query?: string
  category?: string
  limit?: number
}

const books: Book[] = [
  {
    id: 'B001',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-Improvement',
    price: 12500,
    description: 'A practical guide to building good habits and breaking bad ones.',
    rating: 4.8,
    keywords: [
      'personal growth',
      'self development',
      'behavior change',
      'discipline',
      'consistency',
      'motivation',
      'productivity',
      'success',
      'daily routines',
      'goal setting',
      'positive habits',
    ],
  },
  {
    id: 'B002',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg',
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'Productivity',
    price: 14000,
    description: 'Rules for focused success in a distracted world.',
    rating: 4.7,
    keywords: [
      'focus',
      'concentration',
      'deep concentration',
      'time management',
      'distraction',
      'productivity',
      'work performance',
      'professional development',
    ],
  },
  {
    id: 'B003',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    price: 11500,
    description: 'Timeless lessons about wealth, greed, and happiness.',
    rating: 4.9,
    keywords: [
      'personal finance',
      'money management',
      'wealth',
      'investing',
      'financial literacy',
      'saving',
      'financial freedom',
      'financial planning',
    ],
  },
  {
    id: 'B004',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    price: 22000,
    description: 'A handbook of agile software craftsmanship.',
    rating: 4.6,
    keywords: [
      'programming',
      'software development',
      'coding',
      'software engineering',
      'clean architecture',
      'developer',
      'technical skills',
    ],
  },
  {
    id: 'B005',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781591846444-M.jpg',
    title: 'Start With Why',
    author: 'Simon Sinek',
    category: 'Business',
    price: 13500,
    description: 'Discover how great leaders inspire action.',
    rating: 4.5,
    keywords: [
      'leadership',
      'entrepreneurship',
      'business strategy',
      'purpose',
      'management',
      'inspiration',
      'team building',
      'business growth',
    ],
  },
  {
    id: 'B006',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062315007-M.jpg',
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    category: 'Fiction',
    price: 9500,
    description: 'A philosophical novel about following your dreams.',
    rating: 4.8,
    keywords: [
      'dreams',
      'purpose',
      'inspiration',
      'fiction',
      'personal journey',
      'self discovery',
      'adventure',
      'life lessons',
    ],
  },
]

const categoryAliases: Record<string, string[]> = {
  'self improvement': [
    'self improvement',
    'personal growth',
    'personal development',
    'self development',
    'self help',
    'habits',
  ],
  productivity: [
    'focus',
    'time management',
    'concentration',
    'deep work',
    'work performance',
  ],
  finance: [
    'money',
    'wealth',
    'investing',
    'personal finance',
    'financial literacy',
  ],
  technology: [
    'programming',
    'software',
    'coding',
    'software engineering',
  ],
  business: [
    'leadership',
    'entrepreneurship',
    'management',
    'business strategy',
  ],
  fiction: [
    'novels',
    'stories',
    'literature',
    'novel',
  ],
}

const stopWords = new Set([
  'a',
  'an',
  'and',
  'are',
  'about',
  'be',
  'best',
  'book',
  'books',
  'can',
  'for',
  'from',
  'get',
  'give',
  'help',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'recommend',
  'some',
  'suggest',
  'that',
  'the',
  'to',
  'want',
  'what',
  'with',
  'would',
  'you',
])

const tools = [
  {
    name: 'search_books',
    description:
      'Search the bookshop catalogue by title, author, category, or natural-language keywords. Results are ranked by relevance. Supports optional category filtering and a result limit. Use this before recommending books.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'A title, author, interest, goal, or topic. Examples: personal growth, improving focus at work, money management, leadership.',
          maxLength: 200,
        },
        category: {
          type: 'string',
          description:
            'Optional category filter. Examples: Self-Improvement, Productivity, Finance, Technology, Business, Fiction.',
          maxLength: 80,
        },
        limit: {
          type: 'integer',
          description: 'Maximum number of results to return. Defaults to 6.',
          minimum: 1,
          maximum: 6,
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_book_details',
    description:
      'Retrieve the full catalogue record for one book using its exact catalogue ID, such as B001. Use this when a visitor asks for more information about a specific book.',
    inputSchema: {
      type: 'object',
      properties: {
        book_id: {
          type: 'string',
          description: 'The book catalogue ID, for example B001.',
          minLength: 4,
          maxLength: 4,
        },
      },
      required: ['book_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_categories',
    description:
      'List the available bookshop categories. Use this when a visitor asks what types of books are available.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
]

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getSearchTerms(value: string): string[] {
  return normalize(value)
    .split(' ')
    .filter((term) => term.length > 1 && !stopWords.has(term))
}

function containsTerm(text: string, term: string): boolean {
  const normalizedText = ` ${normalize(text)} `
  const normalizedTerm = normalize(term)

  if (!normalizedTerm) return false

  return normalizedText.includes(` ${normalizedTerm} `)
}

function scoreBook(book: Book, query: string): number {
  const normalizedQuery = normalize(query)

  if (!normalizedQuery) return 0

  const title = normalize(book.title)
  const author = normalize(book.author)
  const category = normalize(book.category)
  const description = normalize(book.description)
  const keywords = book.keywords.map(normalize)

  const searchable = [
    title,
    author,
    category,
    description,
    ...keywords,
  ].join(' ')

  const queryTerms = getSearchTerms(normalizedQuery)

  let score = 0

  // Full phrase matches are stronger than individual word matches.
  if (title === normalizedQuery) score += 30
  else if (title.includes(normalizedQuery)) score += 20

  if (author === normalizedQuery) score += 25
  else if (author.includes(normalizedQuery)) score += 15

  if (category === normalizedQuery) score += 20

  if (searchable.includes(normalizedQuery)) score += 8

  // Score individual meaningful words according to field relevance.
  for (const term of queryTerms) {
    if (containsTerm(title, term)) {
      score += 8
    } else if (containsTerm(author, term)) {
      score += 7
    } else if (containsTerm(category, term)) {
      score += 6
    } else if (keywords.some((keyword) => containsTerm(keyword, term))) {
      score += 5
    } else if (containsTerm(description, term)) {
      score += 2
    }
  }

  // Reward matching a complete catalogue keyword phrase.
  for (const keyword of keywords) {
    if (
      normalizedQuery.includes(keyword) ||
      keyword.includes(normalizedQuery)
    ) {
      score += 7
    }
  }

  // Reward results that match a larger proportion of the query.
  if (queryTerms.length > 1) {
    const matchedTerms = queryTerms.filter((term) =>
      searchable.split(' ').includes(term),
    ).length

    score += matchedTerms * 2
  }

  return score
}

function canonicalCategory(value: string): string | null {
  const normalizedValue = normalize(value)

  if (!normalizedValue) return null

  for (const book of books) {
    const canonical = normalize(book.category)

    if (canonical === normalizedValue) {
      return canonical
    }

    const aliases = categoryAliases[canonical] ?? []

    if (aliases.some((alias) => normalize(alias) === normalizedValue)) {
      return canonical
    }
  }

  return null
}

function matchesCategory(book: Book, category: string): boolean {
  if (!category) return true

  const requestedCategory = canonicalCategory(category)

  if (!requestedCategory) return false

  return normalize(book.category) === requestedCategory
}

function textResult(value: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text:
          typeof value === 'string'
            ? value
            : JSON.stringify(value),
      },
    ],
  }
}

function toolError(message: string) {
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: message,
      },
    ],
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  )
}

function readOptionalString(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (value === undefined) return ''

  if (typeof value !== 'string') {
    throw new Error(`The "${field}" argument must be a string.`)
  }

  const trimmed = value.trim()

  if (trimmed.length > maxLength) {
    throw new Error(
      `The "${field}" argument must not exceed ${maxLength} characters.`,
    )
  }

  return trimmed
}

function parseSearchArguments(args: Record<string, unknown>): SearchArguments {
  const query = readOptionalString(args.query, 'query', 200)
  const category = readOptionalString(args.category, 'category', 80)

  if (query === null || category === null) {
    throw new Error('Invalid search arguments.')
  }

  if (!query && !category) {
    throw new Error(
      'Provide a search query or a category to search the catalogue.',
    )
  }

  let limit = 6

  if (args.limit !== undefined) {
    if (
      typeof args.limit !== 'number' ||
      !Number.isInteger(args.limit) ||
      args.limit < 1 ||
      args.limit > 6
    ) {
      throw new Error('The "limit" argument must be an integer between 1 and 6.')
    }

    limit = args.limit
  }

  if (category && !canonicalCategory(category)) {
    throw new Error(
      `Unknown category "${category}". Use list_categories to see available categories.`,
    )
  }

  return {
    query: query ?? '',
    category: category ?? '',
    limit,
  }
}

function createBookServer(): Server {
  const server = new Server(
    {
      name: 'independent-bookshop',
      version: '1.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  )

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools,
  }))

  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const args = isRecord(params.arguments) ? params.arguments : {}

    try {
      if (params.name === 'search_books') {
        const searchArgs = parseSearchArguments(args)
        const query = searchArgs.query ?? ''
        const category = searchArgs.category ?? ''

        const results = books
          .map((book, index) => ({
            book,
            index,
            score: scoreBook(book, query),
          }))
          .filter(({ book, score }) => {
            const matchesQuery = !query || score > 0
            const matchesRequestedCategory = matchesCategory(
              book,
              category,
            )

            return matchesQuery && matchesRequestedCategory
          })
          .sort((a, b) => {
            return b.score - a.score || a.index - b.index
          })
          .slice(0, searchArgs.limit ?? 6)
          .map(({ book }) => book)

        return textResult(results)
      }

      if (params.name === 'get_book_details') {
        const bookId = readOptionalString(
          args.book_id,
          'book_id',
          4,
        )

        if (!bookId) {
          return toolError('The "book_id" argument is required.')
        }

        const normalizedId = bookId.toUpperCase()

        const book = books.find(
          (item) => item.id === normalizedId,
        )

        if (!book) {
          return toolError(
            `Book "${normalizedId}" was not found. Use search_books to find available books.`,
          )
        }

        return textResult(book)
      }

      if (params.name === 'list_categories') {
        const categories = [
          ...new Set(books.map((book) => book.category)),
        ]

        return textResult(categories)
      }

      return toolError(`Unknown tool: ${params.name}`)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while processing the tool request.'

      return toolError(message)
    }
  })

  return server
}

export async function handleMcp(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  if (request.method !== 'POST') {
    response.writeHead(405, {
      Allow: 'POST',
      'Content-Type': 'text/plain; charset=utf-8',
    })
    response.end('Method not allowed. Use POST for MCP requests.')
    return
  }

  const server = createBookServer()

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  })

  let cleanedUp = false

  const cleanup = async () => {
    if (cleanedUp) return

    cleanedUp = true

    await Promise.allSettled([
      transport.close(),
      server.close(),
    ])
  }

  response.once('finish', () => {
    void cleanup()
  })

  response.once('close', () => {
    void cleanup()
  })

  try {
    await server.connect(transport)
    await transport.handleRequest(request, response)
  } catch (error) {
    await cleanup()
    throw error
  }
}
