// Regression cases for tastejs/todomvc#2309, scoped to the React example.
describe('React: cancelling a todo edit with Escape', () => {
  beforeEach(() => {
    cy.visit('/react/dist/')
    cy.get('.new-todo').type('Original title{enter}')
  })

  it('keeps a todo when Escape cancels an empty edit', () => {
    cy.get('[data-testid="todo-item-label"]').dblclick()
    cy.get('.todo-list li .edit').clear().type('{esc}')

    cy.get('.todo-list li').should('have.length', 1).and('not.have.class', 'editing')
    cy.get('[data-testid="todo-item-label"]').should('have.text', 'Original title')
    cy.get('.new-todo').click()
    cy.get('[data-testid="todo-item-label"]').should('have.text', 'Original title')
  })

  it('allows a new edit to be committed after Escape', () => {
    cy.get('[data-testid="todo-item-label"]').dblclick()
    cy.get('.todo-list li .edit').clear().type('Discarded title{esc}')
    cy.get('.todo-list li').should('not.have.class', 'editing')

    cy.get('[data-testid="todo-item-label"]').dblclick()
    cy.get('.todo-list li .edit').clear().type('Saved title{enter}')

    cy.get('.todo-list li').should('not.have.class', 'editing')
    cy.get('[data-testid="todo-item-label"]').should('have.text', 'Saved title')
  })

  it('preserves the completed state when an edit is cancelled', () => {
    cy.get('[data-testid="todo-item-toggle"]').check()
    cy.get('.todo-list li').should('have.class', 'completed')
    cy.get('[data-testid="todo-item-label"]').dblclick()
    cy.get('.todo-list li .edit').clear().type('Discarded title{esc}')
    cy.get('.todo-list li').should('not.have.class', 'editing').and('have.class', 'completed')

    cy.get('.new-todo').click()
    cy.get('[data-testid="todo-item-label"]').should('have.text', 'Original title')
    cy.get('[data-testid="todo-item-toggle"]').should('be.checked')
  })
})
