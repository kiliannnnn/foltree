import { generateId } from "../utils";
import { User as IUser } from "galaxy-types";

export class User implements IUser {
  private _id: string;
  private _name: string;
  private _email: string;
  private _deleted = false;

  constructor(name: string, email: string, id?: string) {
    this._id = id || generateId();
    this._name = name;
    this._email = email;
  }

  // === READ ===
  get id(): string {
    return this._id;
  }
  get name(): string {
    return this._name;
  }
  get email(): string {
    return this._email;
  }

  // === UPDATE ===
  set name(value: string) {
    if (!value.trim()) throw new Error("Name cannot be empty");
    this._name = value;
  }
  set email(value: string) {
    if (!value.includes("@")) throw new Error("Invalid email format");
    this._email = value;
  }

  // === DELETE ===
  delete() {
    this._deleted = true;
  }

  // === CREATE / REPLACE ===
  replace(name: string, email: string) {
    this.name = name;
    this.email = email;
  }

  // === EXTRA ===
  isDeleted(): boolean {
    return this._deleted;
  }
}