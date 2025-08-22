import { describe, it, expect } from 'vitest';
import { User } from '../src/classes/User';

describe('User class', () => {
  it('should create a User instance', () => {
    const user = new User('user1', 'user1@gmail.com');
    expect(user).toBeInstanceOf(User);
    expect(user.name).toBe('user1');
    expect(user.email).toBe('user1@gmail.com');
    expect(typeof user.id).toBe('string');
    expect(user.isDeleted()).toBe(false);
  });

  it('should set and get name and email', () => {
    const user = new User('user2', 'user2@gmail.com');
    user.name = 'newName';
    user.email = 'new@email.com';
    expect(user.name).toBe('newName');
    expect(user.email).toBe('new@email.com');
  });

  it('should throw on invalid name or email', () => {
    const user = new User('user3', 'user3@gmail.com');
    expect(() => (user.name = '   ')).toThrow();
    expect(() => (user.email = 'invalid')).toThrow();
  });

  it('should delete and replace user', () => {
    const user = new User('user4', 'user4@gmail.com');
    user.delete();
    expect(user.isDeleted()).toBe(true);
    user.replace('replaced', 'replaced@email.com');
    expect(user.name).toBe('replaced');
    expect(user.email).toBe('replaced@email.com');
  });
});
