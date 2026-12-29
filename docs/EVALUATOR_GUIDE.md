
# Evaluator Guide

## 1. Project Overview

**Chapter & Co.** is an independent demonstration project showcasing the integration of TensorPass AI Connect into a React-based bookshop.

The project demonstrates how an application can expose its functionality to an AI assistant through a custom Model Context Protocol (MCP) server.

Visitors can browse the bookshop normally or use the AI assistant to discover books through natural language conversations.

## 2. What This Project Demonstrates

The implementation demonstrates:

- Initializing the TensorPass AI Connect SDK.
- Integrating the TensorPass `AiChatPopup` React component.
- Connecting an AI assistant to a custom MCP endpoint.
- Implementing MCP tools using the Model Context Protocol SDK.
- Validating tool arguments and handling invalid inputs.
- Returning structured catalogue information.
- Rendering structured book recommendation cards in the frontend.
- Supporting conversational and multi-step book discovery.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend interface |
| TypeScript | Application and server implementation |
| Vite | Development server and build tooling |
| TensorPass AI Connect | AI integration |
| `@tensorpass/aiconnect-react` | React assistant component |
| Model Context Protocol SDK | Custom MCP server |
| Node.js | Server runtime |

## 4. Prerequisites

Before running the project, ensure you have:

- Node.js installed.
- npm installed.
- A modern web browser.
- Internet connectivity for the AI Connect experience.

## 5. Installation and Setup

Open a terminal in the project root directory.

Install dependencies:

```bash
npm install
```

The project reads an optional TensorPass site key from:

`VITE_TENSORPASS_SITE_KEY`

The current local implementation does not require adding a site key to the project configuration to attempt the local integration. The variable is passed as `undefined` when absent.

## 6. Running the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, normally:

`http://localhost:5173/`

The MCP endpoint is:

`http://localhost:5173/api/mcp`

For production-build verification, run:

```bash
npm run build
npm run preview
```

The preview application normally runs at:

`http://localhost:4173/`

The preview MCP endpoint is:

`http://localhost:4173/api/mcp`

## 7. Testing the Bookshop Interface

Verify the following interactions:

1. Open the bookshop homepage.
2. Browse the available books.
3. Search for a book by title or author.
4. Filter the catalogue by category.
5. Open a book to view its details.
6. Add a book to the shopping cart.
7. Increase or decrease the quantity.
8. Remove a book from the cart.
9. Refresh the page and verify cart persistence.
10. Open and interact with the AI assistant.

## 8. Testing the AI Assistant

Open the floating AI assistant and try the following prompts.

### Prompt 1: General book discovery

"Recommend books that can help me improve my productivity."

**Expected behaviour:**

The assistant should search the catalogue and recommend relevant books, such as Deep Work or Atomic Habits.

### Prompt 2: Search by author

"Do you have any books by James Clear?"

**Expected behaviour:**

The assistant should use the catalogue search tool and identify Atomic Habits.

### Prompt 3: Book details

"Tell me more about Atomic Habits."

**Expected behaviour:**

The assistant should retrieve the relevant book information using the book details tool.

### Prompt 4: Browse categories

"What categories of books are available?"

**Expected behaviour:**

The assistant should retrieve and explain the available catalogue categories.

### Prompt 5: Multi-step conversation

"Recommend a book about managing money."

Follow up with:

"Who wrote it, and what is its price?"

**Expected behaviour:**

The assistant should maintain the conversational context and provide relevant information about the recommended book.

## 9. MCP Tools Available

The MCP server exposes three tools.

### `search_books`

Searches the local catalogue using a search query and/or category.

Arguments:

- `query`: Optional search text.
- `category`: Optional catalogue category.
- `limit`: Maximum number of results, between 1 and 6.

At least one of `query` or `category` must be supplied.

### `get_book_details`

Retrieves detailed information about a book.

Argument:

- `book_id`: Four-character book identifier, such as `B001`.

### `list_categories`

Returns all available book categories.

No required arguments.

## 10. Manual MCP Verification

The MCP endpoint can also be tested independently using an HTTP client or PowerShell.

Endpoint:

`http://localhost:4173/api/mcp`

Required Accept header:

```powershell
$headers = @{
    Accept = "application/json, text/event-stream"
}
```

The following MCP operations can be verified:

- `initialize`
- `tools/list`
- `tools/call`

Available tool names:

- `search_books`
- `get_book_details`
- `list_categories`

For detailed testing results, see [TESTING.md](TESTING.md).

## 11. Expected Project Behaviour

A successful demonstration should show:

- The bookshop frontend loading correctly.
- The floating TensorPass AI assistant opening.
- The assistant responding to visitor questions.
- The assistant accessing the custom MCP endpoint.
- Catalogue tools being discovered and called.
- Relevant book information being returned.
- Structured recommendation cards appearing where applicable.
- Invalid tool arguments producing readable errors.

## 12. Project Scope

This project is an AI Connect integration demonstration, not a complete ecommerce platform.

Included:

- Demonstration book catalogue.
- Book search and filtering.
- Book detail views.
- Frontend shopping cart.
- Conversational AI assistant.
- Custom MCP server and tools.

Intentionally excluded:

- Checkout.
- Payment processing.
- Real order management.
- Live inventory management.
- External product database integration.

## 13. Deployment Considerations

The current MCP endpoint is exposed through a custom Vite plugin during local development and preview.

For production deployment, the MCP server must be hosted through a Node.js backend or equivalent server integration that exposes `/api/mcp`.

Deploying only the static frontend build will not provide the MCP endpoint.

A production deployment should also configure the appropriate TensorPass site key for its registered domain if required.

## 14. Additional Documentation

- [Project README](../README.md)
- [System Architecture](ARCHITECTURE.md)
- [Testing Documentation](TESTING.md)

