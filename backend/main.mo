import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type Activity = {
    date : Text;
    streak : Nat;
    longestStreak : Nat;
    totalDaysActive : Nat;
    lastActiveDate : ?Text;
  };

  type Task = {
    id : Nat;
    title : Text;
    description : Text;
    scheduledTime : Text;
    isCompleted : Bool;
    reminderEnabled : Bool;
    createdAt : Time.Time;
    date : Text;
  };

  type UserProfile = {
    name : Text;
  };

  module Tasks {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };
  };

  // Persistent storage
  let tasks = Map.empty<Principal, List.List<Task>>();
  let activities = Map.empty<Principal, Activity>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  var taskId = 0;

  // Curated quotes list
  let quotes = [
    "Believe you can and you're halfway there.",
    "Every day is a new beginning.",
    "Small steps lead to big changes.",
    "Consistency is key to success.",
    "You are stronger than you think.",
    "Dream big, work hard, stay focused.",
    "Hustle in silence, let your success make the noise.",
    "Stay positive, work hard, make it happen.",
    "The secret of getting ahead is getting started.",
    "Push yourself, because no one else is going to do it for you.",
    "Success is the sum of small efforts repeated day in and day out.",
    "Don't watch the clock, do what it does. Keep going.",
    "The future depends on what you do today.",
    "Success doesn't come from what you do occasionally, it comes from what you do consistently.",
    "The only way to do great work is to love what you do.",
    "Believe in yourself and all that you are.",
    "Discipline is the bridge between goals and accomplishment.",
    "You don't have to be great to start, but you have to start to be great.",
    "Success is not for the lazy.",
    "Stay focused and never give up.",
  ];

  include MixinAuthorization(accessControlState);

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Task functions
  public shared ({ caller }) func createTask(title : Text, description : Text, scheduledTime : Text, reminderEnabled : Bool, date : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create tasks");
    };

    let newTask : Task = {
      id = taskId;
      title;
      description;
      scheduledTime;
      isCompleted = false;
      reminderEnabled;
      createdAt = Time.now();
      date;
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { List.empty<Task>() };
      case (?existingTask) { existingTask };
    };
    userTasks.add(newTask);

    tasks.add(caller, userTasks);
    taskId += 1;
    taskId - 1;
  };

  public query ({ caller }) func getTasks(date : Text) : async [Task] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get tasks");
    };

    switch (tasks.get(caller)) {
      case (null) { [] };
      case (?userTasks) {
        userTasks.filter(func(task) { task.date == date }).toArray();
      };
    };
  };

  public shared ({ caller }) func updateTask(id : Nat, title : Text, description : Text, scheduledTime : Text, reminderEnabled : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update tasks");
    };

    switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Task not found") };
      case (?userTasks) {
        let updatedTasks = userTasks.map<Task, Task>(
          func(task) {
            if (task.id == id) {
              {
                id = task.id;
                title;
                description;
                scheduledTime;
                isCompleted = task.isCompleted;
                reminderEnabled;
                createdAt = task.createdAt;
                date = task.date;
              };
            } else {
              task;
            };
          }
        );

        tasks.add(caller, updatedTasks);
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete tasks");
    };

    switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Task not found") };
      case (?userTasks) {
        let remainingTasks = userTasks.filter(func(task) { task.id != id });
        tasks.add(caller, remainingTasks);
      };
    };
  };

  public shared ({ caller }) func markTaskComplete(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };

    switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Task not found") };
      case (?userTasks) {
        let updatedTasks = userTasks.map<Task, Task>(
          func(task) {
            if (task.id == id) {
              {
                id = task.id;
                title = task.title;
                description = task.description;
                scheduledTime = task.scheduledTime;
                isCompleted = true;
                reminderEnabled = task.reminderEnabled;
                createdAt = task.createdAt;
                date = task.date;
              };
            } else {
              task;
            };
          }
        );
        tasks.add(caller, updatedTasks);
        await recordActivity();
      };
    };
  };

  // Activity functions
  public shared ({ caller }) func recordActivity() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record activity");
    };
    let today = "2024-03-01";

    let current = switch (activities.get(caller)) {
      case (null) {
        {
          date = today;
          streak = 1;
          longestStreak = 1;
          totalDaysActive = 1;
          lastActiveDate = ?today;
        };
      };
      case (?activity) {
        {
          date = today;
          streak = if (activity.lastActiveDate != ?today) {
            activity.streak + 1;
          } else {
            activity.streak;
          };
          longestStreak = if (activity.streak + 1 > activity.longestStreak) {
            activity.streak + 1;
          } else {
            activity.longestStreak;
          };
          totalDaysActive = if (activity.lastActiveDate != ?today) {
            activity.totalDaysActive + 1;
          } else {
            activity.totalDaysActive;
          };
          lastActiveDate = ?today;
        };
      };
    };

    activities.add(caller, current);
  };

  public query ({ caller }) func getStreakData() : async Activity {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get streak data");
    };

    switch (activities.get(caller)) {
      case (null) {
        {
          date = "2024-03-01";
          streak = 0;
          longestStreak = 0;
          totalDaysActive = 0;
          lastActiveDate = null;
        };
      };
      case (?activity) { activity };
    };
  };

  // Quote of the Day
  public query ({ caller }) func getDailyQuote() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get the daily quote");
    };

    let daysSinceReference = 45;
    let quoteIndex = daysSinceReference % quotes.size();
    quotes[quoteIndex];
  };
};
