import { Collection } from '@mnjs/data';

const storageKey = 'todos-marionette';

const Todos = Collection.extend({
	setCompleted(completed, todos = this.models) {
		for (const todo of todos) {
			todo.set('completed', completed);
		}
		this.trigger('completion:changed');
	},

	completed() {
		return this.models.filter(todo => todo.get('completed'));
	}
});

function readTodos() {
	try {
		return JSON.parse(localStorage.getItem(storageKey) || '[]');
	} catch (error) {
		console.warn('Could not load saved todos.', error);
		return [];
	}
}

export function loadTodos() {
	const todos = new Todos(readTodos());
	function save() {
		try {
			localStorage.setItem(storageKey, JSON.stringify(todos.toArray()));
		} catch (error) {
			console.warn('Could not save todos.', error);
		}
	}
	todos.on({ update: save, 'change:title': save, 'completion:changed': save });
	return todos;
}
