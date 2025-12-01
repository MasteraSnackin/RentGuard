import AccessControl "authorization/access-control";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Debug "mo:base/Debug";
import Time "mo:base/Time";
import Text "mo:base/Text";
import List "mo:base/List";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";



actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();

  // Initialize auth (first caller becomes admin, others become users)
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    // Admin-only check happens inside
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type UserProfile = {
    name : Text;
    contactDetails : Text;
    location : Text;
    language : Text;
  };

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  // Storage setup
  let storage = Storage.new();
  include MixinStorage(storage);

  // Types
  public type IssueCategory = {
    #maintenance;
    #safety;
    #habitability;
    #harassment;
    #leaseViolation;
  };

  public type SeverityLevel = {
    #low;
    #medium;
    #high;
    #critical;
  };

  public type Evidence = {
    file : Storage.ExternalBlob;
    timestamp : Time.Time;
    location : ?Text;
    verified : Bool;
  };

  public type IssueStatus = {
    #reported;
    #acknowledged;
    #inProgress;
    #resolved;
  };

  public type Issue = {
    id : Text;
    user : Principal;
    title : Text;
    description : Text;
    category : IssueCategory;
    severity : SeverityLevel;
    timestamp : Time.Time;
    location : ?Text;
    media : [Evidence];
    status : IssueStatus;
  };

  public type Communication = {
    id : Text;
    user : Principal;
    landlord : Text;
    summary : Text;
    date : Time.Time;
    status : Text;
    evidence : [Storage.ExternalBlob];
  };

  public type LegalResource = {
    id : Text;
    jurisdiction : Text;
    title : Text;
    content : Text;
    type_ : Text;
  };

  public type LandlordRating = {
    id : Text;
    landlord : Text;
    rating : Nat;
    comments : Text;
    timestamp : Time.Time;
  };

  public type Notification = {
    id : Text;
    user : Principal;
    message : Text;
    type_ : Text;
    timestamp : Time.Time;
    read : Bool;
  };

  // Data storage
  transient let textMap = OrderedMap.Make<Text>(Text.compare);

  var issues = textMap.empty<Issue>();
  var communications = textMap.empty<Communication>();
  var legalResources = textMap.empty<LegalResource>();
  var landlordRatings = textMap.empty<LandlordRating>();
  var notifications = textMap.empty<Notification>();

  // Issue Management
  public shared ({ caller }) func createIssue(title : Text, description : Text, category : IssueCategory, severity : SeverityLevel, location : ?Text, media : [Evidence]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can create issues");
    };

    let id = Text.concat("issue-", debug_show (Time.now()));
    let issue : Issue = {
      id;
      user = caller;
      title;
      description;
      category;
      severity;
      timestamp = Time.now();
      location;
      media;
      status = #reported;
    };

    issues := textMap.put(issues, id, issue);
    id;
  };

  public query ({ caller }) func getMyIssues() : async [Issue] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view issues");
    };

    var userIssues = List.nil<Issue>();
    for ((_, issue) in textMap.entries(issues)) {
      if (issue.user == caller) {
        userIssues := List.push(issue, userIssues);
      };
    };
    List.toArray(userIssues);
  };

  public query ({ caller }) func getIssueById(id : Text) : async ?Issue {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view issues");
    };

    switch (textMap.get(issues, id)) {
      case (null) { null };
      case (?issue) {
        if (issue.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only view your own issues");
        };
        ?issue;
      };
    };
  };

  public shared ({ caller }) func updateIssueStatus(id : Text, status : IssueStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can update issue status");
    };

    switch (textMap.get(issues, id)) {
      case (null) { Debug.trap("Issue not found") };
      case (?issue) {
        if (issue.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Only issue owner or admin can update status");
        };
        let updatedIssue = { issue with status };
        issues := textMap.put(issues, id, updatedIssue);
      };
    };
  };

  // Communication Tracker
  public shared ({ caller }) func logCommunication(landlord : Text, summary : Text, status : Text, evidence : [Storage.ExternalBlob]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can log communications");
    };

    let id = Text.concat("comm-", debug_show (Time.now()));
    let communication : Communication = {
      id;
      user = caller;
      landlord;
      summary;
      date = Time.now();
      status;
      evidence;
    };

    communications := textMap.put(communications, id, communication);
    id;
  };

  public query ({ caller }) func getMyCommunications() : async [Communication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view communications");
    };

    var userComms = List.nil<Communication>();
    for ((_, comm) in textMap.entries(communications)) {
      if (comm.user == caller) {
        userComms := List.push(comm, userComms);
      };
    };
    List.toArray(userComms);
  };

  // Legal Resource Center
  public shared ({ caller }) func addLegalResource(jurisdiction : Text, title : Text, content : Text, type_ : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can add legal resources");
    };

    let id = Text.concat("resource-", debug_show (Time.now()));
    let resource : LegalResource = {
      id;
      jurisdiction;
      title;
      content;
      type_;
    };

    legalResources := textMap.put(legalResources, id, resource);
    id;
  };

  public query ({ caller }) func getLegalResourcesByJurisdiction(jurisdiction : Text) : async [LegalResource] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view legal resources");
    };

    var resources = List.nil<LegalResource>();
    for ((_, resource) in textMap.entries(legalResources)) {
      if (resource.jurisdiction == jurisdiction) {
        resources := List.push(resource, resources);
      };
    };
    List.toArray(resources);
  };

  // Community Dashboard
  public shared ({ caller }) func submitLandlordRating(landlord : Text, rating : Nat, comments : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can submit ratings");
    };

    let id = Text.concat("rating-", debug_show (Time.now()));
    let ratingEntry : LandlordRating = {
      id;
      landlord;
      rating;
      comments;
      timestamp = Time.now();
    };

    landlordRatings := textMap.put(landlordRatings, id, ratingEntry);
    id;
  };

  public query ({ caller }) func getLandlordRatings(landlord : Text) : async [LandlordRating] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view landlord ratings");
    };

    var ratings = List.nil<LandlordRating>();
    for ((_, rating) in textMap.entries(landlordRatings)) {
      if (rating.landlord == landlord) {
        ratings := List.push(rating, ratings);
      };
    };
    List.toArray(ratings);
  };

  // Notifications & Case Management
  public query ({ caller }) func getActiveCases() : async [Issue] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view active cases");
    };

    var activeCases = List.nil<Issue>();
    for ((_, issue) in textMap.entries(issues)) {
      if (issue.user == caller and issue.status != #resolved) {
        activeCases := List.push(issue, activeCases);
      };
    };
    List.toArray(activeCases);
  };

  // Notification System
  public shared ({ caller }) func createNotification(message : Text, type_ : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can create notifications");
    };

    let id = Text.concat("notif-", debug_show (Time.now()));
    let notification : Notification = {
      id;
      user = caller;
      message;
      type_;
      timestamp = Time.now();
      read = false;
    };

    notifications := textMap.put(notifications, id, notification);
    id;
  };

  public query ({ caller }) func getMyNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view notifications");
    };

    var userNotifs = List.nil<Notification>();
    for ((_, notif) in textMap.entries(notifications)) {
      if (notif.user == caller) {
        userNotifs := List.push(notif, userNotifs);
      };
    };
    List.toArray(userNotifs);
  };

  public shared ({ caller }) func markNotificationAsRead(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can mark notifications as read");
    };

    switch (textMap.get(notifications, id)) {
      case (null) { Debug.trap("Notification not found") };
      case (?notif) {
        if (notif.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Only notification owner or admin can update status");
        };
        let updatedNotif = { notif with read = true };
        notifications := textMap.put(notifications, id, updatedNotif);
      };
    };
  };

  // Search and Filtering
  public query ({ caller }) func searchLegalResources(searchTerm : Text) : async [LegalResource] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can search legal resources");
    };

    var results = List.nil<LegalResource>();
    for ((_, resource) in textMap.entries(legalResources)) {
      if (Text.contains(resource.title, #text searchTerm) or Text.contains(resource.jurisdiction, #text searchTerm) or Text.contains(resource.type_, #text searchTerm)) {
        results := List.push(resource, results);
      };
    };
    List.toArray(results);
  };

  public query ({ caller }) func searchLandlords(searchTerm : Text) : async [LandlordRating] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can search landlords");
    };

    var results = List.nil<LandlordRating>();
    for ((_, rating) in textMap.entries(landlordRatings)) {
      if (Text.contains(rating.landlord, #text searchTerm)) {
        results := List.push(rating, results);
      };
    };
    List.toArray(results);
  };

  public query ({ caller }) func filterLandlordsByRating(minRating : Nat) : async [LandlordRating] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can filter landlords");
    };

    var results = List.nil<LandlordRating>();
    for ((_, rating) in textMap.entries(landlordRatings)) {
      if (rating.rating >= minRating) {
        results := List.push(rating, results);
      };
    };
    List.toArray(results);
  };

  // Language Support
  public shared ({ caller }) func setLanguagePreference(language : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can set language preference");
    };

    switch (principalMap.get(userProfiles, caller)) {
      case (null) { Debug.trap("User profile not found") };
      case (?profile) {
        let updatedProfile = { profile with language };
        userProfiles := principalMap.put(userProfiles, caller, updatedProfile);
      };
    };
  };
};

