import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Task {
    id: bigint;
    title: string;
    isCompleted: boolean;
    scheduledTime: string;
    date: string;
    createdAt: Time;
    reminderEnabled: boolean;
    description: string;
}
export interface Activity {
    streak: bigint;
    date: string;
    lastActiveDate?: string;
    longestStreak: bigint;
    totalDaysActive: bigint;
}
export type Time = bigint;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createTask(title: string, description: string, scheduledTime: string, reminderEnabled: boolean, date: string): Promise<bigint>;
    deleteTask(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDailyQuote(): Promise<string>;
    getStreakData(): Promise<Activity>;
    getTasks(date: string): Promise<Array<Task>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markTaskComplete(id: bigint): Promise<void>;
    recordActivity(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateTask(id: bigint, title: string, description: string, scheduledTime: string, reminderEnabled: boolean): Promise<void>;
}
