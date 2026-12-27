import 'todomvc-common/base.css';
import 'todomvc-app-css/index.css';
import 'todomvc-common/base.js';
import { View, setDataApi, setDomApi } from 'marionette';
import { DataApi } from '@mnjs/data';
import { html } from '@mnjs/html';
import HtmlDomApi from '@mnjs/html/marionette';
import { loadTodos } from './todos.js';
import TodoList from './todo-list.js';
import Footer from './footer.js';

setDataApi(DataApi);
setDomApi(HtmlDomApi);

function currentFilter() {
	const hash = location.hash;
	return hash === '#/active' || hash === '#/completed' ? hash : '#/';
}

function listFilter() {
	const filter = currentFilter();
	return filter === '#/' ? null : { completed: filter === '#/completed' };
}

const Board = View.extend({
	template: () => html`
		<header class="header">
			<h1>todos</h1>
			<input class="new-todo" placeholder="What needs to be done?" aria-label="New todo" autofocus>
		</header>
		<section id="main" class="main">
			<input id="toggle-all" class="toggle-all" type="checkbox">
			<label for="toggle-all">Mark all as complete</label>
			<div class="items"></div>
		</section>
		<div class="summary"></div>
	`,
	regions: { items: '.items', footer: '.summary' },
	ui: { main: '.main', toggleAll: '.toggle-all' },
	events: {
		'keydown .new-todo': 'addTodo',
		'change @ui.toggleAll': 'toggleAll'
	},
	collectionEvents: {
		update: 'updateMain',
		'completion:changed': 'updateMain'
	},

	initialize() {
		this.onHashChange = () => {
			this.getChildView('items').setFilter(listFilter());
			this.getChildView('footer').render();
		};
		window.addEventListener('hashchange', this.onHashChange);
	},

	onBeforeDestroy() {
		window.removeEventListener('hashchange', this.onHashChange);
	},

	onRender() {
		const { collection } = this;
		this.showChildView('items', new TodoList({ collection, viewFilter: listFilter() }));
		this.showChildView('footer', new Footer({
			collection,
			templateContext: () => ({ filter: currentFilter() })
		}));
		this.updateMain();
	},

	addTodo(event) {
		if (event.isComposing || event.key !== 'Enter') return;
		const input = event.delegateTarget;
		const title = input.value.trim();
		if (!title) return;
		this.collection.add({ id: crypto.randomUUID(), title, completed: false });
		input.value = '';
	},

	toggleAll(event) {
		this.collection.setCompleted(event.delegateTarget.checked);
	},

	updateMain() {
		const empty = this.collection.length === 0;
		this.getUI('main')[0].hidden = empty;
		this.getUI('toggleAll')[0].checked = !empty && this.collection.models.every(todo => todo.get('completed'));
	}
});

new Board({
	el: document.getElementById('todoapp'),
	collection: loadTodos()
}).render();
