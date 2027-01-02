# API for agents and other sites

Read-only, no key, CORS open, cached for five minutes. The live `/llms.txt` lists these addresses with the right host.

| Address                                                             | Gives                                                                                                                         |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/ifp?q=&subject=&level=&grade=&mode=&topic=&page=&per=` | Search, 24 per page. `per` is 1 to 48. `level` is `fondasi`, `sd`, `smp` or `lanjut`.                                         |
| `GET /api/v1/ifp/{id}`                                              | One IFP with topics, goals (TP), outcomes (CP), play and embed addresses.                                                     |
| `GET /api/v1/topic/{code}`                                          | A curriculum topic and its IFPs.                                                                                              |
| `GET /api/v1/curriculum`                                            | Subjects and grades with coverage.                                                                                            |
| `GET /api/v1/curriculum/{id}`                                       | Topics in teaching order. The id is the same as Pusat Modul's `/peta/{id}`, for example `mtk-4`.                              |
| `GET /api/v1/meta`                                                  | Totals, subjects, modes, and the commit of this deploy. `grade` counts subjects for that class.                               |
| `GET /api/v1/sources`                                               | Titles on the reference sites and what covers them.                                                                           |
| `POST /mcp`                                                         | MCP over streamable HTTP, without sessions. Tools: `search_ifp`, `get_ifp`, `list_curriculum`, `get_curriculum`, `get_topic`. |

Errors are JSON with a `message` in Indonesian and a 400, 404 or 500 status. In `questions`, the first option is the right one.

An IFP can hold `media`: pictures, clips and 3D models with a relative `url`, an Indonesian `alt`, for a cover a small `thumb`, for a clip a `poster` and a question to discuss, and for a model a `poster`, named `parts`, and a `credit` when the licence asks for one. The files allow any origin and never change under the same address.

## For Pusat Modul

A topic page there can call `/api/v1/topic/{code}` with its own topic code and link `/ifp/{id}`, or show `/main/{id}/{mode}?sematan=1` in an iframe. Show that `status: draft` means not reviewed yet.
