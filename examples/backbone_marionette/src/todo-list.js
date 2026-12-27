import { CollectionView, View } from 'marionette';
import { html } from '@mnjs/html';

const Todo = View.extend({
	tagName: 'li',
	createState() {
		return { editing: false };
	},
	className() {
		const classes = [];
		if (this.model.get('completed')) classes.push('completed');
		if (this.getState().editing) classes.push('editing');
		return classes.join(' ');
	},
	template: ({ title, completed }) => html`
		<div class="view">
			<input class="toggle" type="checkbox" aria-keyshortcuts="Enter Delete" .checked=${completed} aria-label=${'Toggle ' + title}>
			<label>${title}</label>
			<button class="destroy" aria-label=${'Delete ' + title}></button>
		</div>
		<input class="edit" aria-label="Edit todo">
	`,
	modelEvents: { change: 'render' },
	ui: { toggle: '.toggle', editor: '.edit' },
	events: {
		'change @ui.toggle': 'toggle',
		'keydown @ui.toggle': 'handleToggleKey',
		'dblclick label': 'edit',
		'keydown @ui.editor': 'handleKey',
		'blur @ui.editor': 'finish'
	},
	triggers: { 'click .destroy': 'remove:todo' },

	onRender() {
		this.renderAttributes();
	},

	// Filtering can blur the editor while Marionette detaches this row.
	onBeforeDetach() {
		this.detaching = true;
	},

	onDetach() {
		this.detaching = false;
	},

	toggle(event) {
		this.trigger('toggle:todo', this, event.delegateTarget.checked);
	},

	handleToggleKey(event) {
		if (event.isComposing || event.repeat) return;
		if (event.key === 'Enter') this.edit();
		if (event.key === 'Delete') this.trigger('remove:todo', this);
	},

	edit() {
		this.getState().editing = true;
		this.renderAttributes();
		const input = this.getUI('editor')[0];
		input.value = this.model.get('title');
		input.focus();
		input.select();
	},

	handleKey(event) {
		if (event.isComposing) return;
		if (event.key === 'Escape') {
			this.getState().editing = false;
			this.renderAttributes();
		} else if (event.key === 'Enter') {
			event.delegateTarget.blur();
		} else {
			return;
		}
		if (this.isAttached()) this.getUI('toggle')[0].focus();
	},

	finish(event) {
		if (this.detaching || !this.getState().editing) return;
		this.getState().editing = false;
		this.renderAttributes();
		const title = event.delegateTarget.value.trim();
		if (title) {
			this.model.set('title', title);
		} else {
			this.trigger('remove:todo', this);
		}
	}
});

export default CollectionView.extend({
	tagName: 'ul',
	className: 'todo-list',
	childView: Todo,
	collectionEvents: { 'completion:changed': 'filter' },
	childViewEvents: {
		'toggle:todo'(row, completed) {
			this.collection.setCompleted(completed, [row.model]);
		},
		'remove:todo'(row) {
			this.collection.remove(row.model);
		}
	}
});
