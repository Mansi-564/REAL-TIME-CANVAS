import { User } from './types';

export class UserManager {
  private users: Map<string, User> = new Map();
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  updateUsers(users: User[]) {
    this.users.clear();
    users.forEach(user => {
      this.users.set(user.id, user);
    });
    this.render();
  }

  getUsers(): User[] {
    return Array.from(this.users.values());
  }

  private render() {
    this.container.innerHTML = '';

    const title = document.createElement('div');
    title.className = 'users-title';
    title.textContent = `Online Users (${this.users.size})`;
    this.container.appendChild(title);

    this.users.forEach(user => {
      const userEl = document.createElement('div');
      userEl.className = 'user-item';

      const colorDot = document.createElement('div');
      colorDot.className = 'user-color';
      colorDot.style.backgroundColor = user.color;

      const userId = document.createElement('div');
      userId.className = 'user-id';
      userId.textContent = user.id.substring(0, 8);

      userEl.appendChild(colorDot);
      userEl.appendChild(userId);
      this.container.appendChild(userEl);
    });
  }
}
