
# System Architecture

## 1. Overview

Chapter & Co. is a React-based demonstration bookshop integrated with TensorPass AI Connect.

The application combines a conventional bookshop interface with a conversational AI assistant. Visitors can browse books manually or use natural language to discover books, retrieve book information, and explore available categories.

The AI assistant accesses the bookshop's functionality through a custom Model Context Protocol (MCP) server.

The project demonstrates how an existing application can expose its functionality to an AI assistant using MCP tools.

## 2. High-Level Architecture

The system consists of four primary components:

1. React frontend.
2. TensorPass AI Connect integration.
3. Custom MCP server.
4. Local book catalogue.

### Architecture Diagram

```mermaid
flowchart TD
    A[Website Visitor]

    A --> B[React Bookshop]
    A --> C[TensorPass AI Assistant]

    B --> D[Book Catalogue UI]
    B --> E[Shopping Cart]

    C --> F[TensorPass AI Connect SDK]
    F --> G[MCP Endpoint /api/mcp]

    G --> H[Custom MCP Server]

    H --> I[search_books]
    H --> J[get_book_details]
    H --> K[list_categories]

    I --> L[Local Book Catalogue]
    J --> L
    K --> L

    L --> H
    H --> G
    G --> F
    F --> C

    C --> M[Assistant Response]
    C --> N[Structured Recommendation Cards]
```

## 3. Frontend Architecture

The frontend is implemented using React and TypeScript.

Vite provides the development server and production build tooling.

### Main frontend files

| File | Responsibility |
|---|---|
| `src/main.tsx` | Initializes TensorPass AI Connect and mounts the React application. |
| `src/App.tsx` | Contains the storefront and AI assistant integration. |
| `src/App.css` | Application-specific styling. |
| `src/index.css` | Global styles and layout defaults. |

### Storefront functionality

The storefront provides:

- Book browsing.
- Search by title, author, and related information.
- Category filtering.
- Individual book detail views.
- Shopping cart functionality.
- Quantity management.
- Cart item removal.
- Cart persistence through browser local storage.

The cart is maintained on the frontend and is not connected to an order-processing or payment system.

## 4. TensorPass AI Connect Integration

TensorPass AI Connect provides the integration between the application and its conversational AI experience.

### SDK initialization

The SDK is initialized in:

`src/main.tsx`

The application creates an `AiConnect` client and reads the optional site key from the environment variable:

`VITE_TENSORPASS_SITE_KEY`

The current implementation passes `undefined` when the environment variable is absent.

No local `.env` file or site key is currently configured.

### Assistant interface

The conversational assistant is integrated into the React application using:

`AiChatPopup`

The component is imported from:

`@tensorpass/aiconnect-react`

The assistant is configured to communicate with the application's MCP endpoint:

`/api/mcp`

### Structured tool result rendering

The application uses the `renderToolResults` callback to render structured book recommendation results in the storefront.

This allows tool results to be presented as book recommendation cards rather than relying exclusively on plain text responses.

## 5. Model Context Protocol Server

The custom MCP server is implemented in:

`server/bookMcpServer.ts`

It uses the Model Context Protocol SDK and Streamable HTTP transport.

The server exposes catalogue functionality as tools that the AI assistant can discover and invoke.

### MCP server capabilities

The server supports:

- MCP initialization.
- Tool discovery.
- Tool execution.
- Argument validation.
- Structured tool responses.
- Error handling.

### Available MCP tools

#### 5.1 search_books

Purpose:

Searches the local book catalogue using a search query and/or category.

Arguments:

| Argument | Type | Description |
|---|---|---|
| `query` | String | Optional search text. |
| `category` | String | Optional catalogue category. |
| `limit` | Number | Maximum number of results, between 1 and 6. |

At least one of `query` or `category` must be supplied.

The search implementation considers:

- Book titles.
- Authors.
- Categories.
- Descriptions.
- Keywords.

The tool validates the supplied arguments and returns matching catalogue records.

#### 5.2 get_book_details

Purpose:

Retrieves detailed information about an individual book.

Argument:

| Argument | Type | Description |
|---|---|---|
| `book_id` | String | Four-character book identifier, such as `B001`. |

The tool looks up the requested book in the local catalogue.

If the identifier does not exist, the server returns a readable tool error.

#### 5.3 list_categories

Purpose:

Returns the available book categories.

The current catalogue contains:

- Self-Improvement.
- Productivity.
- Finance.
- Technology.
- Business.
- Fiction.

This tool allows the assistant to discover the catalogue's available categories.

## 6. Book Catalogue

The project uses a predefined local book catalogue.

It currently contains six demonstration books.

| ID | Title | Author | Category |
|---|---|---|---|
| B001 | Atomic Habits | James Clear | Self-Improvement |
| B002 | Deep Work | Cal Newport | Productivity |
| B003 | The Psychology of Money | Morgan Housel | Finance |
| B004 | Clean Code | Robert C. Martin | Technology |
| B005 | Start With Why | Simon Sinek | Business |
| B006 | The Alchemist | Paulo Coelho | Fiction |

The catalogue supplies the information used by the MCP tools.

No external inventory database or live book-management service is connected.

## 7. MCP HTTP Integration

The Vite integration is implemented in:

`server/demoServer.ts`

It registers the MCP handler at:

`/api/mcp`

The endpoint is exposed through the Vite development server and Vite preview server.

### Endpoint configuration

| Environment | Endpoint |
|---|---|
| Development | `http://localhost:5173/api/mcp` |
| Production preview | `http://localhost:4173/api/mcp` |

### HTTP behaviour

The MCP handler:

- Accepts POST requests.
- Rejects unsupported HTTP methods.
- Requires an Accept header containing both `application/json` and `text/event-stream`.
- Uses Streamable HTTP transport.
- Handles server and tool errors.

The MCP server uses stateless HTTP transport, with session ID generation disabled.

## 8. End-to-End Request Flow

A typical interaction between a visitor and the AI assistant follows this process.

### Step 1: Visitor submits a question

A visitor opens the floating AI assistant and submits a natural-language question.

Example:

"Recommend books that can help me improve my productivity."

### Step 2: Assistant identifies the required operation

The AI assistant determines that catalogue search functionality is needed.

It selects the appropriate MCP tool, such as `search_books`.

### Step 3: TensorPass AI Connect communicates with MCP

TensorPass AI Connect sends the tool request to the application's MCP endpoint:

`/api/mcp`

### Step 4: MCP server validates the request

The custom MCP server receives the request and validates the supplied arguments.

Invalid arguments are rejected with explanatory tool errors.

### Step 5: Tool executes against the catalogue

The selected tool performs the requested operation against the local book catalogue.

### Step 6: MCP server returns the result

The MCP server returns the matching catalogue information to the AI integration.

### Step 7: Assistant generates a response

The assistant uses the returned information to formulate a conversational answer.

### Step 8: Frontend renders the result

Where applicable, the application renders structured book recommendation cards through its tool-result rendering integration.

## 9. Sequence Diagram

```mermaid
sequenceDiagram
    participant User as Website Visitor
    participant UI as React Frontend
    participant AI as TensorPass AI Connect
    participant MCP as MCP Server
    participant DB as Local Book Catalogue

    User->>UI: Submit book discovery question
    UI->>AI: Send conversational request
    AI->>MCP: Invoke catalogue tool
    MCP->>MCP: Validate tool arguments
    MCP->>DB: Search or retrieve book information
    DB-->>MCP: Return catalogue records
    MCP-->>AI: Return MCP tool result
    AI-->>UI: Generate assistant response
    UI-->>User: Display response and recommendation cards
```

## 10. Error Handling and Validation

The MCP server validates tool inputs before executing catalogue operations.

Examples of tested validation scenarios include:

| Scenario | Expected behaviour |
|---|---|
| Unknown category | Return a readable tool error. |
| Unknown book ID | Return a book-not-found error. |
| Missing search query and category | Reject the search request. |
| Invalid search limit | Reject values outside the permitted range. |

Tool errors are returned using the MCP error response mechanism with `isError: true`.

This helps the assistant receive useful error information rather than silently failing.

## 11. Development and Execution

### Local development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend is normally available at:

`http://localhost:5173/`

The MCP endpoint is:

`http://localhost:5173/api/mcp`

### Production build

Create the production bundle:

```bash
npm run build
```

### Local production preview

Run:

```bash
npm run preview
```

The preview frontend is normally available at:

`http://localhost:4173/`

The MCP endpoint is also exposed during Vite preview:

`http://localhost:4173/api/mcp`

## 12. Production Deployment Considerations

The current MCP integration is provided through a custom Vite plugin.

This supports the local development and preview environments used to demonstrate and test the integration.

A production deployment must provide a Node.js backend or equivalent server integration that exposes the MCP endpoint at `/api/mcp`.

Deploying only the static `dist` directory will not provide the MCP server.

A production deployment may also require a TensorPass site key registered for the deployment domain, depending on the hosting and AI Connect configuration.

## 13. Design Decisions

### Separation of concerns

The frontend handles the user interface, while the MCP server exposes catalogue operations.

### MCP-based tool integration

The assistant accesses application functionality through defined MCP tools rather than requiring direct access to the frontend's internal state.

### Local catalogue

A predefined catalogue keeps the demonstration self-contained and makes tool behaviour predictable during evaluation.

### Stateless transport

The MCP server uses stateless Streamable HTTP transport.

### Structured results

Book information can be presented through structured recommendation cards in the frontend.

### Deliberate project scope

The shopping cart demonstrates frontend functionality only. Checkout, payment processing and real order management are intentionally excluded.

## 14. Current Limitations

- The catalogue contains six predefined books.
- Catalogue data is local rather than database-backed.
- No live inventory service is connected.
- The shopping cart does not create real orders.
- Checkout and payment processing are not implemented.
- Production hosting of the MCP endpoint has not been verified.
- No automated MCP test suite is currently included.

## 15. Conclusion

Chapter & Co. demonstrates the integration of TensorPass AI Connect into a React application through a custom MCP server.

The architecture separates the storefront from the AI integration and catalogue tools, allowing the assistant to access application functionality through defined interfaces.

The implementation demonstrates MCP tool discovery, tool execution, input validation, error handling, conversational book discovery and structured recommendation rendering.
