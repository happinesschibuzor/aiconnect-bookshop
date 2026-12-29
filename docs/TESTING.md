
# Testing Documentation

## 1. Overview

This document describes the testing performed on the Chapter & Co. AI-powered bookshop integration.

Testing covered the frontend, production build, code quality and custom Model Context Protocol (MCP) server.

The MCP protocol checks were performed manually using Windows PowerShell HTTP requests.

## 2. Code Quality and Build Checks

### ESLint

**Command:**

```bash
npm run lint
```

**Result:** Passed. No lint errors or warnings were reported.

### Production Build

**Command:**

```bash
npm run build
```

**Result:** Passed.

The build completed successfully, including TypeScript checks and Vite production bundling.

A non-blocking bundle-size advisory was reported for JavaScript chunks exceeding 500 KB. This did not prevent the build from succeeding.

## 3. Frontend Smoke Testing

The application was started using the Vite production preview:

```bash
npm run preview
```

The preview was accessed at:

`http://localhost:4173/`

The following interactions were manually checked:

- Storefront loads successfully.
- Book covers display.
- Search and category filters work.
- Book details display correctly.
- Books can be added to the cart.
- Cart quantities can be updated.
- Cart items can be removed.
- Cart contents persist after refreshing the page.
- Notifications display correctly.
- The AI assistant opens and responds.
- Structured book recommendation cards display correctly.
- Multi-step book discovery conversations work.

**Result:** All listed interactions were confirmed working during manual testing.

## 4. MCP Protocol Testing

The MCP endpoint was tested through the local production preview:

`http://localhost:4173/api/mcp`

Requests were sent using PowerShell with the required Accept header:

```powershell
$headers = @{
    Accept = "application/json, text/event-stream"
}
```

### Initialization

An MCP `initialize` request was sent.

- Expected result: Successful HTTP response and MCP initialization.
- Observed result: HTTP 200.

### Tool Discovery

A `tools/list` request was sent.

- Expected result: The server returns the available tools.
- Observed result: HTTP 200.

The three tools were available:

- `search_books`
- `get_book_details`
- `list_categories`

## 5. MCP Tool Testing

### search_books

**Test input:**
- Query: `improving focus at work`
- Limit: `3`

**Expected result:** Relevant catalogue matches.

**Observed result:** The search returned `B002 — Deep Work`.

### get_book_details

**Test input:**
- Book ID: `B001`

**Expected result:** Detailed information about the requested book.

**Observed result:** The server returned the Atomic Habits book record.

### list_categories

**Test input:** No required arguments.

**Expected result:** All available book categories.

**Observed result:** All six categories were returned.

**Result:** All three tools were successfully called.

## 6. Input Validation and Error Handling

The following invalid-input scenarios were tested:

| Scenario | Expected behaviour | Observed result |
|---|---|---|
| Unknown category | Return a readable tool error. | Passed |
| Unknown book ID (`B999`) | Return a book-not-found error. | Passed |
| Missing search query and category | Reject the request. | Passed |
| Invalid limit (`99`) | Reject the out-of-range value. | Passed |

The server returned MCP tool errors using `isError: true` with explanatory messages.

## 7. Test Summary

| Test area | Result |
|---|---|
| ESLint | Passed |
| TypeScript and production build | Passed |
| Frontend smoke testing | Passed |
| MCP initialization | Passed |
| MCP tool discovery | Passed |
| `search_books` | Passed |
| `get_book_details` | Passed |
| `list_categories` | Passed |
| Input validation | Passed |

## 8. Testing Limitations

- MCP protocol tests were performed manually, not through an automated test framework.
- There is currently no `npm test` script.
- Tests use the predefined local book catalogue.
- External AI service availability and credentials may affect the assistant experience.
- Production deployment and a separately hosted production MCP backend have not been verified.
- The production build reports a non-blocking large-bundle advisory.

## 9. Conclusion

The frontend, production build and custom MCP integration were manually verified in the local environment.

All three MCP tools returned the expected results for the tested scenarios, and invalid inputs produced readable tool errors.

These results demonstrate the tested local integration behaviour. They should not be interpreted as a claim that the application has undergone a complete automated or production deployment test.
