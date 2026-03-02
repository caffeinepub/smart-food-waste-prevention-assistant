import Time "mo:core/Time";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type required by the frontend
  public type UserProfile = {
    name : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get their profile");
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
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type StorageType = {
    #fridge;
    #freezer;
    #pantry;
    #counter;
  };

  module StorageType {
    public func toText(storageType : StorageType) : Text {
      switch (storageType) {
        case (#fridge) { "fridge" };
        case (#freezer) { "freezer" };
        case (#pantry) { "pantry" };
        case (#counter) { "counter" };
      };
    };
  };

  type Unit = {
    #kg;
    #g;
    #liter;
    #ml;
    #piece;
  };

  module Unit {
    public func toText(unit : Unit) : Text {
      switch (unit) {
        case (#kg) { "kg" };
        case (#g) { "g" };
        case (#liter) { "liter" };
        case (#ml) { "ml" };
        case (#piece) { "piece" };
      };
    };
  };

  type FoodItem = {
    id : Nat;
    user : Principal;
    itemName : Text;
    purchaseDate : Time.Time;
    storageType : StorageType;
    quantity : Nat;
    unit : Unit;
    freshnessScore : Nat; // 0-100
    recommendation : Text;
    pricePerUnit : Float;
  };

  module FoodItemResponse {
    public func compare(response1 : FoodItemResponse, response2 : FoodItemResponse) : Order.Order {
      switch (Text.compare(response1.item.itemName, response2.item.itemName)) {
        case (#equal) {
          if (response1.item.freshnessScore < response2.item.freshnessScore) {
            #less;
          } else if (response1.item.freshnessScore > response2.item.freshnessScore) {
            #greater;
          } else {
            #equal;
          };
        };
        case (order) { order };
      };
    };
  };

  type FoodItemResponse = {
    item : FoodItem;
    freshnessScore : Nat;
    recommendation : Text;
  };

  type NGO = {
    name : Text;
    area : Text;
    contactInfo : Text;
    acceptedFoodTypes : [Text];
  };

  type WasteReductionStats = {
    totalFoodItemsSaved : Nat;
    totalMoneySavedINR : Float;
  };

  let foodItemIdCounter = Map.empty<Principal, Nat>();
  let allNGOS = List.fromArray<NGO>([
    {
      name = "Chennai Food Bank";
      area = "T. Nagar";
      contactInfo = "chennai_food_bank@example.com";
      acceptedFoodTypes = ["Vegetables", "Grains", "Canned Goods"];
    },
    {
      name = "Anna Nagar Charity";
      area = "Anna Nagar";
      contactInfo = "annanagar_charity@example.com";
      acceptedFoodTypes = ["Fruits", "Bread", "Dairy"];
    },
    {
      name = "Pallikaranai Food Rescue";
      area = "Pallikaranai";
      contactInfo = "pallikaranai_rescue@example.com";
      acceptedFoodTypes = ["Cooked Food", "Beverages"];
    },
    {
      name = "South Chennai Helpers";
      area = "Velachery";
      contactInfo = "southhelpers@example.com";
      acceptedFoodTypes = ["Dry Goods", "Rice", "Lentils"];
    },
    {
      name = "Central Chennai Aid";
      area = "Nungambakkam";
      contactInfo = "central_aid@example.com";
      acceptedFoodTypes = ["All Items"];
    },
  ]);

  let foodItems = Map.empty<Principal, List.List<FoodItem>>();
  let userStats = Map.empty<Principal, WasteReductionStats>();

  // Function to get and increment the next food item ID for a user
  func getNextFoodItemId(user : Principal) : Nat {
    let currentId = switch (foodItemIdCounter.get(user)) {
      case (?id) { id };
      case (null) { 0 };
    };
    let nextId = currentId + 1;
    foodItemIdCounter.add(user, nextId);
    nextId;
  };

  // Calculate Freshness Score
  func calculateFreshnessScore(item : FoodItem) : (Nat, Text) {
    let currentTime = Time.now();
    let daysStored = Int.abs((currentTime - item.purchaseDate) / 86400000000000);

    let shelfLife = func() : Nat {
      switch (item.storageType) {
        case (#fridge) {
          if (item.itemName.contains(#char 'd')) { 7 }
          else if (item.itemName.contains(#char 'm')) { 3 }
          else { 10 };
        };
        case (#freezer) { 180 };
        case (#pantry) { 30 };
        case (#counter) { 5 };
      };
    };

    let rawScore = (shelfLife().toInt() * 100) / (daysStored + 1);
    let freshnessScore : Nat = if (rawScore > 100) { 100 } else { rawScore.toNat() };

    let recommendation = if (freshnessScore > 70) {
      "Store Safely";
    } else if (freshnessScore > 60) {
      "Cook Now";
    } else {
      "Donate/Discard";
    };

    (freshnessScore, recommendation);
  };

  // Add Food Item with uniqueness check
  public shared ({ caller }) func addFoodItem(
    itemName : Text,
    purchaseDate : Time.Time,
    storageType : StorageType,
    quantity : Nat,
    unit : Unit,
    pricePerUnit : Float
  ) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add food items");
    };

    if (quantity == 0) {
      Runtime.trap("Quantity cannot be zero.");
    };

    let newFoodItemId = getNextFoodItemId(caller);

    let (freshnessScore, recommendation) = calculateFreshnessScore({
      id = newFoodItemId;
      user = caller;
      itemName;
      purchaseDate;
      storageType;
      quantity;
      unit;
      freshnessScore = 0;
      recommendation = "";
      pricePerUnit;
    });

    let newItem : FoodItem = {
      id = newFoodItemId;
      user = caller;
      itemName;
      purchaseDate;
      storageType;
      quantity;
      unit;
      freshnessScore;
      recommendation;
      pricePerUnit;
    };

    switch (foodItems.get(caller)) {
      case (?existingItems) {
        let duplicates = existingItems.values().filter(
          func(item) {
            item.itemName == itemName and item.purchaseDate == purchaseDate and item.storageType == storageType
          }
        );
        switch (duplicates.size() > 0) {
          case (true) {
            Runtime.trap("Duplicate item. Same item with identical purchase date and storage type already exists.");
          };
          case (false) {
            existingItems.add(newItem);
            foodItems.add(caller, existingItems);
          };
        };
      };
      case (null) {
        let newList = List.empty<FoodItem>();
        newList.add(newItem);
        foodItems.add(caller, newList);
      };
    };
    newFoodItemId;
  };

  // Get all food items sorted by freshness
  public query ({ caller }) func getFoodItems() : async [FoodItemResponse] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get food items");
    };

    switch (foodItems.get(caller)) {
      case (?items) {
        let responses = items.values().map(
          func(item) : FoodItemResponse {
            {
              item;
              freshnessScore = item.freshnessScore;
              recommendation = item.recommendation;
            };
          }
        );
        responses.toArray().sort();
      };
      case (null) { [] };
    };
  };

  // Update Food Item
  public shared ({ caller }) func updateFoodItem(
    id : Nat,
    newQuantity : Nat,
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update food items");
    };

    switch (foodItems.get(caller)) {
      case (?items) {
        let updatedItems = items.map<FoodItem, FoodItem>(
          func(item) {
            if (item.id == id) {
              {
                id = item.id;
                user = item.user;
                itemName = item.itemName;
                purchaseDate = item.purchaseDate;
                storageType = item.storageType;
                quantity = newQuantity;
                unit = item.unit;
                freshnessScore = item.freshnessScore;
                recommendation = item.recommendation;
                pricePerUnit = item.pricePerUnit;
              };
            } else { item };
          }
        );
        foodItems.add(caller, updatedItems);
      };
      case (null) { Runtime.trap("ItemList does not exist") };
    };
  };

  // Delete Food Item
  public shared ({ caller }) func deleteFoodItem(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete food items");
    };

    switch (foodItems.get(caller)) {
      case (?items) {
        let filteredItems = items.filter(
          func(item) { item.id != id }
        );
        foodItems.add(caller, filteredItems);
      };
      case (null) { Runtime.trap("ItemList does not exist") };
    };
  };

  // Get NGOs - public, no auth required (guests can view)
  public query func getNGOs() : async [NGO] {
    allNGOS.values().toArray();
  };

  // Update waste reduction stats
  public shared ({ caller }) func markAsDonatedOrCooked(itemId : Nat, isDonated : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can mark items as donated/cooked");
    };

    switch (foodItems.get(caller)) {
      case (?items) {
        switch (items.find(func(item) { item.id == itemId })) {
          case (?foundItem) {
            let currentStats = switch (userStats.get(caller)) {
              case (?stats) { stats };
              case (null) { { totalFoodItemsSaved = 0; totalMoneySavedINR = 0.0 } };
            };
            let updatedStats : WasteReductionStats = {
              totalFoodItemsSaved = currentStats.totalFoodItemsSaved + 1;
              totalMoneySavedINR = currentStats.totalMoneySavedINR + (foundItem.quantity.toFloat() * foundItem.pricePerUnit);
            };
            userStats.add(caller, updatedStats);
          };
          case (null) { Runtime.trap("Item does not exist") };
        };
      };
      case (null) { Runtime.trap("ItemList does not exist") };
    };
  };

  // Get waste reduction stats
  public query ({ caller }) func getWasteReductionStats() : async WasteReductionStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get waste reduction stats");
    };

    switch (userStats.get(caller)) {
      case (?stats) { stats };
      case (null) { { totalFoodItemsSaved = 0; totalMoneySavedINR = 0.0 } };
    };
  };
};
