import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface WasteReductionStats {
    totalMoneySavedINR: number;
    totalFoodItemsSaved: bigint;
}
export interface FoodItem {
    id: bigint;
    purchaseDate: Time;
    storageType: StorageType;
    unit: Unit;
    user: Principal;
    pricePerUnit: number;
    freshnessScore: bigint;
    itemName: string;
    quantity: bigint;
    recommendation: string;
}
export interface NGO {
    contactInfo: string;
    area: string;
    name: string;
    acceptedFoodTypes: Array<string>;
}
export interface FoodItemResponse {
    item: FoodItem;
    freshnessScore: bigint;
    recommendation: string;
}
export interface UserProfile {
    name: string;
    email: string;
}
export enum StorageType {
    counter = "counter",
    freezer = "freezer",
    fridge = "fridge",
    pantry = "pantry"
}
export enum Unit {
    g = "g",
    kg = "kg",
    ml = "ml",
    liter = "liter",
    piece = "piece"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFoodItem(itemName: string, purchaseDate: Time, storageType: StorageType, quantity: bigint, unit: Unit, pricePerUnit: number): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteFoodItem(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFoodItems(): Promise<Array<FoodItemResponse>>;
    getNGOs(): Promise<Array<NGO>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWasteReductionStats(): Promise<WasteReductionStats>;
    isCallerAdmin(): Promise<boolean>;
    markAsDonatedOrCooked(itemId: bigint, isDonated: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateFoodItem(id: bigint, newQuantity: bigint): Promise<void>;
}
