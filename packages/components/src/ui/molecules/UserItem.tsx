import { Component } from "solid-js";
import { Avatar } from "../atoms/Avatar";

export type User = { id: string; name: string; email: string };

export type UserItemProps = {
  user: User;
  onDelete?: (id: string) => void;
};

export const UserItem: Component<UserItemProps> = (props) => {
  return (
    <div class="flex items-center justify-between py-2">
      <div class="flex items-center gap-3">
        <Avatar name={props.user.name} />
        <div>
          <div class="font-semibold">{props.user.name}</div>
          <div class="text-sm text-base-content/60">{props.user.email}</div>
        </div>
      </div>
      <div>
        <button class="btn btn-sm btn-error btn-outline" onClick={() => props.onDelete && props.onDelete(props.user.id)}>Delete</button>
      </div>
    </div>
  );
};

export default UserItem;
