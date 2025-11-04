import { Component, For } from "solid-js";
import { UserItem, User } from "./UserItem";

export type UserListProps = {
  users: User[];
  onDelete?: (id: string) => void;
};

export const UserList: Component<UserListProps> = (props) => {
  return (
    <div class="divide-y divide-base-200">
      <For each={props.users} fallback={<div class="py-4 text-center text-base-content/60">No users found.</div>}>
        {(u) => <UserItem user={u} onDelete={props.onDelete} />}
      </For>
    </div>
  );
};

export default UserList;
