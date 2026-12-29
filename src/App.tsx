
import { useEffect, useMemo, useState } from 'react'
import { AiChatPopup } from '@tensorpass/aiconnect-react'
import './App.css'

interface Book {
  id: string
  coverUrl: string
  title: string
  author: string
  category: string
  price: number
  rating: number
  color: string
  initials: string
  description: string
}

interface BookResult {
  id: string
  title: string
  author: string
  category: string
  price: number
  rating: number
  coverUrl: string
  description?: string
}

interface BookCoverProps {
  src: string
  alt: string
  initials: string
  className: string
  color?: string
}

interface CartNotice {
  id: number
  title: string
}

const books: Book[] = [
  {
    id: 'B001',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-Improvement',
    price: 12500,
    rating: 4.8,
    color: 'sand',
    initials: 'AH',
    description:
      'An accessible guide to building good habits, breaking bad ones, and making small improvements that compound into remarkable results. James Clear explains how tiny changes in behaviour can transform your daily routines and long-term outcomes.',
  },
  {
    id: 'B002',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg',
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'Productivity',
    price: 14000,
    rating: 4.7,
    color: 'blue',
    initials: 'DW',
    description:
      'Cal Newport explores the value of focused, distraction-free work in a world full of interruptions. The book presents practical strategies for improving concentration, developing valuable skills, and producing meaningful work.',
  },
  {
    id: 'B003',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    price: 11500,
    rating: 4.9,
    color: 'green',
    initials: 'PM',
    description:
      'Morgan Housel explores how personal experiences, emotions, and behaviour influence financial decisions. Through engaging stories, the book explains why managing money successfully is often more about behaviour than technical knowledge.',
  },
  {
    id: 'B004',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    price: 22000,
    rating: 4.6,
    color: 'dark',
    initials: 'CC',
    description:
      'A practical software engineering guide focused on writing readable, maintainable, and well-structured code. Robert C. Martin discusses naming, functions, comments, error handling, testing, and the principles of professional software development.',
  },
  {
    id: 'B005',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781591846444-M.jpg',
    title: 'Start With Why',
    author: 'Simon Sinek',
    category: 'Business',
    price: 13500,
    rating: 4.5,
    color: 'orange',
    initials: 'SW',
    description:
      'Simon Sinek examines how inspiring leaders and organisations communicate their purpose. The book introduces the idea of starting with why to build trust, inspire action, and create lasting connections with customers and teams.',
  },
  {
    id: 'B006',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062315007-M.jpg',
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    category: 'Fiction',
    price: 9500,
    rating: 4.8,
    color: 'cream',
    initials: 'TA',
    description:
      'A philosophical novel following Santiago, a young shepherd who travels in search of a hidden treasure. Along the way, he encounters people and experiences that lead him to reflect on purpose, courage, personal dreams, and the meaning of life.',
  },
]

const categories = [
  'All books',
  'Self-Improvement',
  'Productivity',
  'Finance',
  'Technology',
  'Business',
  'Fiction',
]

const CART_STORAGE_KEY = 'chapter-co-shopping-cart'

const money = (amount: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)

/**
 * Load and validate the saved shopping cart.
 * Invalid entries and unknown book IDs are ignored.
 */
function loadSavedCart(): Record<string, number> {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY)

    if (!saved) return {}

    const parsed: unknown = JSON.parse(saved)

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return {}
    }

    const validBookIds = new Set(books.map((book) => book.id))
    const validatedCart: Record<string, number> = {}

    for (const [bookId, quantity] of Object.entries(parsed)) {
      if (
        validBookIds.has(bookId) &&
        typeof quantity === 'number' &&
        Number.isInteger(quantity) &&
        quantity > 0
      ) {
        validatedCart[bookId] = quantity
      }
    }

    return validatedCart
  } catch {
    return {}
  }
}

/**
 * Reusable book cover.
 * Displays the real image when available and falls back to initials
 * if the image cannot be loaded.
 */
function BookCover({
  src,
  alt,
  initials,
  className,
  color = '',
}: BookCoverProps) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={`${className} ${color}`.trim()}>
      {!imageFailed && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="book-cover-fallback" aria-label={alt}>
          <span className="cover-edition">
            CHAPTER & CO. / SELECTED READS
          </span>
          <strong>{initials}</strong>
          <span className="cover-bottom">CHAPTER & CO.</span>
        </div>
      )}
    </div>
  )
}

function parseBookResults(result: string): BookResult[] {
  try {
    let parsed: unknown = JSON.parse(result)

    if (
      parsed &&
      typeof parsed === 'object' &&
      'content' in parsed &&
      Array.isArray((parsed as { content: unknown[] }).content)
    ) {
      const content = (
        parsed as { content: Array<{ text?: string }> }
      ).content

      const text = content.find(
        (item) => typeof item.text === 'string',
      )?.text

      if (!text) return []

      parsed = JSON.parse(text)
    }

    if (!Array.isArray(parsed)) return []

    return parsed.filter((item): item is BookResult => {
      return (
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.author === 'string' &&
        typeof item.category === 'string' &&
        typeof item.price === 'number' &&
        typeof item.rating === 'number' &&
        typeof item.coverUrl === 'string'
      )
    })
  } catch {
    return []
  }
}

function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All books')

  const [cart, setCart] = useState<Record<string, number>>(
    () => loadSavedCart(),
  )

  const [cartOpen, setCartOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [cartNotice, setCartNotice] = useState<CartNotice | null>(null)

  // Generates unique notification IDs without calling Date.now().
  const [noticeId, setNoticeId] = useState(0)

  /**
   * Persist cart changes automatically.
   */
  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart),
      )
    } catch (error) {
      console.error('Unable to save shopping cart:', error)
    }
  }, [cart])

  /**
   * Automatically dismiss the add-to-cart notification.
   * Cleanup prevents an older notification timer from dismissing
   * a newer notification.
   */
  useEffect(() => {
    if (!cartNotice) return

    const timeoutId = window.setTimeout(() => {
      setCartNotice(null)
    }, 3000)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [cartNotice])

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase()

    return books.filter((book) => {
      const matchesCategory =
        category === 'All books' || book.category === category

      const matchesSearch =
        !term ||
        book.title.toLowerCase().includes(term) ||
        book.author.toLowerCase().includes(term) ||
        book.category.toLowerCase().includes(term)

      return matchesCategory && matchesSearch
    })
  }, [search, category])

  /**
   * Add a book to the cart and display a confirmation notification.
   */
  const addToCart = (bookId: string) => {
    const book = books.find((item) => item.id === bookId)

    if (!book) return

    setCart((current) => ({
      ...current,
      [bookId]: (current[bookId] ?? 0) + 1,
    }))

    const nextNoticeId = noticeId + 1
    setNoticeId(nextNoticeId)

    setCartNotice({
      id: nextNoticeId,
      title: book.title,
    })
  }

  const updateQuantity = (bookId: string, quantity: number) => {
    setCart((current) => {
      const updated = { ...current }

      if (quantity <= 0) {
        delete updated[bookId]
      } else {
        updated[bookId] = quantity
      }

      return updated
    })
  }

  const cartItems = books.filter(
    (book) => (cart[book.id] ?? 0) > 0,
  )

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0,
  )

  const cartTotal = cartItems.reduce(
    (total, book) => total + book.price * cart[book.id],
    0,
  )

  const relatedBooks = selectedBook
    ? books
        .filter(
          (book) =>
            book.category === selectedBook.category &&
            book.id !== selectedBook.id,
        )
        .concat(
          books.filter(
            (book) =>
              book.category !== selectedBook.category &&
              book.id !== selectedBook.id,
          ),
        )
        .slice(0, 3)
    : []

  return (
    <div className="site-shell">
      <div className="announcement">
        Discover your next great read.
        <span>
          Thoughtfully selected books, one page at a time.
        </span>
      </div>

      <header className="navbar">
        <a className="brand" href="#" aria-label="Chapter and Co home">
          <span className="brand-mark">C.</span>
          <span>
            chapter<span className="brand-light"> & co.</span>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#catalogue">Explore books</a>
          <a href="#about">Our story</a>
        </nav>

        <button
          className="cart-button"
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`Open shopping bag, ${cartCount} items`}
        >
          <span>Bag</span>
          <span className="cart-count">{cartCount}</span>
        </button>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow">
              A BOOKSHOP FOR CURIOUS MINDS
            </span>

            <h1>
              Find the book
              <br />
              that <em>finds you.</em>
            </h1>

            <p>
              Ideas worth discovering. Stories worth remembering.
              Your next favourite book is waiting here.
            </p>

            <a className="primary-button" href="#catalogue">
              Explore the collection <span>↗</span>
            </a>

            <div className="hero-note">
              <span className="note-line" />
              <span>Read more. Think deeper. Grow further.</span>
            </div>
          </div>

          <div
            className="hero-art"
            aria-label="Featured book collection"
          >
            <div className="art-circle circle-one" />
            <div className="art-circle circle-two" />

            <div className="floating-label">
              THE ART OF
              <br />
              DISCOVERY
            </div>

            <div className="featured-book featured-book-back">
              <span>THINK</span>
              <strong>BETTER</strong>
              <small>Ideas for a life well lived</small>
            </div>

            <div className="featured-book featured-book-front">
              <span>
                CHAPTER
                <br />
                01
              </span>
              <strong>
                THE
                <br />
                POWER OF
                <br />
                <i>READING</i>
              </strong>
              <small>A world between covers</small>
            </div>

            <div className="art-caption">
              A little curiosity
              <br />
              goes a long way.
            </div>
          </div>
        </section>

        <section className="catalogue-section" id="catalogue">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE COLLECTION</span>
              <h2>
                Books to <em>get lost in.</em>
              </h2>
            </div>

            <span className="book-total">
              {filteredBooks.length} BOOKS FOUND
            </span>
          </div>

          <div className="catalogue-controls">
            <div className="category-list">
              {categories.map((item) => (
                <button
                  className={
                    category === item ? 'category active' : 'category'
                  }
                  key={item}
                  onClick={() => setCategory(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="search-box">
              <span>⌕</span>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search books or authors"
                aria-label="Search books or authors"
              />
            </label>
          </div>

          <div className="book-grid">
            {filteredBooks.map((book) => (
              <article className="book-card" key={book.id}>
                <BookCover
                  className="book-cover"
                  src={book.coverUrl}
                  alt={`Cover of ${book.title}`}
                  initials={book.initials}
                  color={book.color}
                />

                <div className="book-details">
                  <div className="book-category">
                    {book.category}
                  </div>

                  <h3>{book.title}</h3>

                  <p className="book-author">
                    by {book.author}
                  </p>

                  <div className="book-card-bottom">
                    <strong>{money(book.price)}</strong>
                    <span className="rating">
                      ★ {book.rating}
                    </span>
                  </div>

                  <button
                    className="add-button"
                    type="button"
                    onClick={() => addToCart(book.id)}
                  >
                    Add to bag <span>+</span>
                  </button>

                  <button
                    className="view-details-button"
                    type="button"
                    onClick={() => setSelectedBook(book)}
                  >
                    View details
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredBooks.length === 0 && (
            <div className="empty-state">
              <h3>No books found</h3>
              <p>Try another title, author, or category.</p>

              <button
                onClick={() => {
                  setSearch('')
                  setCategory('All books')
                }}
                type="button"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="ai-promo" id="about">
          <div>
            <span className="eyebrow">
              YOUR PERSONAL READING GUIDE
            </span>

            <h2>
              Not sure what
              <br />
              to read next?
            </h2>

            <p>
              Tell our AI bookshop assistant what you enjoy. It can
              search our catalogue and help you discover your next read.
            </p>
          </div>

          <div className="ai-promo-right">
            <span className="ai-spark">✳</span>
            <span>Powered by your AI account</span>

            <span className="ai-prompt">
              “Find me a book that changes how I think about money.”
            </span>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">C.</span>
          chapter & co.
        </a>

        <span>Good books. Better conversations.</span>
        <span>© 2026 Chapter & Co.</span>
      </footer>

      {/* Add-to-cart notification */}
      {cartNotice && (
        <div
          key={cartNotice.id}
          className="cart-toast"
          role="status"
          aria-live="polite"
        >
          <span className="cart-toast-icon" aria-hidden="true">
            ✓
          </span>

          <span className="cart-toast-message">
            <strong>Added to your bag</strong>
            <small>{cartNotice.title}</small>
          </span>

          <button
            className="cart-toast-close"
            type="button"
            onClick={() => setCartNotice(null)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {selectedBook && (
        <div
          className="book-modal-overlay"
          onClick={() => setSelectedBook(null)}
        >
          <section
            className="book-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedBook.title} details`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="book-modal-close"
              type="button"
              onClick={() => setSelectedBook(null)}
              aria-label="Close book details"
            >
              ×
            </button>

            <div className="book-modal-main">
              <BookCover
                className="book-modal-cover"
                src={selectedBook.coverUrl}
                alt={`Cover of ${selectedBook.title}`}
                initials={selectedBook.initials}
                color={selectedBook.color}
              />

              <div className="book-modal-info">
                <span className="book-category">
                  {selectedBook.category}
                </span>

                <h2>{selectedBook.title}</h2>

                <p className="book-modal-author">
                  by {selectedBook.author}
                </p>

                <div className="book-modal-rating">
                  <span>★ {selectedBook.rating}</span>
                  <span>Chapter & Co. selected read</span>
                </div>

                <div className="book-modal-price">
                  {money(selectedBook.price)}
                </div>

                <div className="book-modal-description">
                  <h3>About this book</h3>
                  <p>{selectedBook.description}</p>
                </div>

                <button
                  className="book-modal-add"
                  type="button"
                  onClick={() => addToCart(selectedBook.id)}
                >
                  Add to bag <span>+</span>
                </button>
              </div>
            </div>

            {relatedBooks.length > 0 && (
              <div className="related-books">
                <div className="related-books-heading">
                  <div>
                    <span className="eyebrow">KEEP EXPLORING</span>
                    <h3>You might also enjoy</h3>
                  </div>
                </div>

                <div className="related-books-grid">
                  {relatedBooks.map((book) => (
                    <button
                      className="related-book"
                      type="button"
                      key={book.id}
                      onClick={() => setSelectedBook(book)}
                    >
                      <BookCover
                        className="related-book-cover"
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        initials={book.initials}
                        color={book.color}
                      />

                      <span className="related-book-info">
                        <strong>{book.title}</strong>
                        <small>{book.author}</small>
                        <small>{money(book.price)}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-header">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>Your bag ({cartCount})</h2>
              </div>

              <button
                className="cart-close"
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="cart-empty">
                <span>♡</span>
                <h3>Your bag is empty</h3>
                <p>Find a book that speaks to you.</p>

                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                >
                  Continue exploring
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map((book) => (
                    <article className="cart-item" key={book.id}>
                      <BookCover
                        className="cart-item-cover"
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        initials={book.initials}
                        color={book.color}
                      />

                      <div className="cart-item-info">
                        <h3>{book.title}</h3>
                        <p>by {book.author}</p>
                        <strong>{money(book.price)}</strong>

                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                book.id,
                                cart[book.id] - 1,
                              )
                            }
                            aria-label={`Decrease ${book.title} quantity`}
                          >
                            −
                          </button>

                          <span>{cart[book.id]}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                book.id,
                                cart[book.id] + 1,
                              )
                            }
                            aria-label={`Increase ${book.title} quantity`}
                          >
                            +
                          </button>

                          <button
                            className="remove-item"
                            type="button"
                            onClick={() => updateQuantity(book.id, 0)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <strong className="cart-item-subtotal">
                        {money(book.price * cart[book.id])}
                      </strong>
                    </article>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="cart-total-row">
                    <span>Subtotal</span>
                    <strong>{money(cartTotal)}</strong>
                  </div>

                  <p>Delivery fees are calculated at checkout.</p>

                  <button
                    className="checkout-button"
                    type="button"
                    disabled
                    title="Checkout will be implemented in a later stage"
                  >
                    Checkout coming soon
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <AiChatPopup
        mcp="/api/mcp"
        title="Chapter & Co. Reading Assistant"
        intro="Tell me what you enjoy reading, what you're trying to learn, or what you'd like to improve. I'll find relevant books from our collection."
        placeholder="What would you like to read?"
        suggestions={[
          'Recommend a book for personal growth',
          'I want to improve my focus at work',
          'Suggest a book about money and investing',
          'I want to become a better leader',
        ]}
        renderToolResults={(turn) => {
          const recommendations = turn.tools
            .filter(
              (activity) =>
                activity.call.name === 'search_books' &&
                activity.result,
            )
            .flatMap((activity) =>
              parseBookResults(activity.result ?? ''),
            )

          const uniqueBooks = Array.from(
            new Map(
              recommendations.map((book) => [book.id, book]),
            ).values(),
          )

          if (uniqueBooks.length === 0) return null

          return (
            <div className="chat-book-results">
              <div className="chat-book-results-heading">
                <span>CHAPTER & CO. COLLECTION</span>
                <span>{uniqueBooks.length} BOOKS</span>
              </div>

              <div className="chat-book-results-grid">
                {uniqueBooks.map((book) => (
                  <article className="chat-book-card" key={book.id}>
                    <BookCover
                      className="chat-book-image"
                      src={book.coverUrl}
                      alt={`Cover of ${book.title}`}
                      initials={book.title
                        .split(' ')
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join('')
                        .toUpperCase()}
                    />

                    <div className="chat-book-info">
                      <span className="chat-book-category">
                        {book.category}
                      </span>

                      <h4>{book.title}</h4>

                      <p>by {book.author}</p>

                      <div className="chat-book-meta">
                        <strong>{money(book.price)}</strong>
                        <span>★ {book.rating}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )
        }}
        system={`You are the AI reading assistant for Chapter & Co., an independent bookshop.

Your job is to understand visitors' natural-language questions and help them discover books from our catalogue.

IMPORTANT SEARCH RULES:
1. Understand the visitor's complete question before searching.
2. Extract the underlying topic, interest, goal, or problem.
3. Convert conversational questions into concise, relevant search queries.
4. Always call search_books before recommending any book.
5. Use get_book_details when a visitor asks for more information about a specific book.
6. Recommend only books returned by our catalogue tools.
7. Never invent book titles, authors, prices, ratings, or availability.
8. Prices are in Nigerian naira.
9. Explain briefly why each recommended book matches the visitor's interests.
10. Respond naturally. Do not ask visitors to reformulate ordinary questions into keywords.

The interface displays visual book cards from the results of search_books. Your written response should complement those cards rather than repeat every catalogue field.`}
      />
    </div>
  )
}

export default App
