import { View } from 'marionette';
import { html, nothing } from '@mnjs/html';

const filters = [
	['#/', 'All'],
	['#/active', 'Active'],
	['#/completed', 'Completed']
];

export default View.extend({
	collectionEvents: { update: 'render', 'completion:changed': 'render' },
	events: { 'click .clear-completed': 'clearCompleted' },

	serializeData() {
		const completed = this.collection.completed().length;
		return { active: this.collection.length - completed, completed };
	},

	template: ({ active, completed, filter }) => html`
		<footer id="footer" class="footer" ?hidden=${!active && !completed}>
			<span class="todo-count"><strong>${active}</strong> ${active === 1 ? 'item' : 'items'} left</span>
			<ul class="filters">
				${filters.map(([href, label]) => html`
					<li><a href=${href} class=${filter === href ? 'selected' : ''}
						aria-current=${filter === href ? 'page' : nothing}>${label}</a></li>
				`)}
			</ul>
			<button class="clear-completed" ?hidden=${!completed}>Clear completed</button>
		</footer>
	`,

	clearCompleted() {
		this.collection.remove(this.collection.completed());
	}
});
