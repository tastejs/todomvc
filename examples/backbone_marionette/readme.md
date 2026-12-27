# TodoMVC: Marionette 5

[Marionette](https://marionettejs.com/) organizes interfaces into Views. This example uses `marionette` and `@mnjs/data` 5.3.0 with `@mnjs/html` 2.0.0. The directory keeps the original URL. Marionette 5 does not require Backbone or jQuery.

## Run

Use npm with Node.js `^22.22.2 || >=24.15.0`. Run these commands from this directory.

```sh
npm ci
npm run build
npm run serve
```

For development run `npm run dev`. Use localhost or HTTPS for `crypto.randomUUID()` and enable local storage to keep todos across reloads. The production build is checked into `dist/` for the static site. Rebuild it after editing `src/`.

To see the Learn sidebar and run the [shared tests](../../tests/README.md), install the root dependencies and start `npm run server` at the repository root. Open [the example](http://localhost:8000/examples/backbone_marionette/dist/). In another terminal at the root run:

```sh
npx cypress run --env framework=backbone_marionette
```

## How it works

[app.js](src/app.js) configures the HTML and data adapters once. Board renders the layout and shows a [TodoList](src/todo-list.js) and a [Footer](src/footer.js) in two Regions. Both borrow the same [Todos collection](src/todos.js).

Try checking a todo under **Active**.

1. The row reports the checkbox change to the list. The list calls `setCompleted` for that model. The master checkbox uses the same operation for all models.
2. Each changed model notifies its own row, which renders the new checkbox state. After the loop, the collection emits one `completion:changed` event.
3. The list explicitly calls `filter()` because changing a model attribute doesn't reapply the collection filter. The completed row leaves the Active list. Footer derives the counts from all the todos, Board updates the master checkbox, and the storage listener saves the collection once.

Always use `setCompleted` to change completion. Calling `todo.set('completed', value)` directly updates the row but skips `completion:changed`, so the filter, counts, master checkbox and saved todos can fall out of sync.

Filtering detaches hidden rows and keeps their Views alive. A full Board render would reset its Regions. Instead, Board updates the main section’s visibility and master checkbox in place. The [fragment](https://github.com/marionettejs/marionette/blob/v5.3.0/docs/guides/fragment-navigation.md) selects the filter. Board releases its hash listener on teardown.

Double-click a title to edit, or focus the row checkbox and press Enter. The row owns its editing flag. `renderAttributes()` updates the row classes without rebuilding the editor. Enter or leaving the input saves the edit. If history navigation filters out the row, the row ignores blur during detachment and keeps the draft for when it returns. Escape discards it. With a row checkbox focused, Space toggles the todo and Delete removes it.

Only the todos are saved to `todos-marionette`. If storage is unavailable, edits still work in memory and the console reports the failure. The app leaves the old Backbone.LocalStorage records under `todos-backbone-marionette` untouched. The historical directory URL redirects to the build with its query and filter intact.

## Credits

The original Backbone.Marionette example was created by [Jarrod Overson](https://github.com/jsoverson) and [Derick Bailey](https://github.com/derickbailey). The [TasteJS template](https://github.com/tastejs/todomvc-app-template) was adapted for dynamic rows, accessible names and module loading. [TodoMVC CSS by Sindre Sorhus](https://github.com/tastejs/todomvc-app-css) is bundled by Vite. Both are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [third-party notices](NOTICE.txt).
