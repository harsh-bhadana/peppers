"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

export type DeliveryMode = "delivery" | "pickup";
export type OrderStage =
  | null
  | "confirmed"
  | "preparing"
  | "rider_assigned"
  | "out_for_delivery"
  | "delivered";

type DeliveryState = {
  mode: DeliveryMode;
  pincode: string;
  isPincodeValid: boolean | null;
  orderStage: OrderStage;
};

type DeliveryContextType = {
  mode: DeliveryMode;
  setMode: (mode: DeliveryMode) => void;
  pincode: string;
  setPincode: (pincode: string) => void;
  isPincodeValid: boolean | null;
  setIsPincodeValid: (valid: boolean | null) => void;
  orderStage: OrderStage;
  setOrderStage: (stage: OrderStage) => void;
};

const STORAGE_KEY = "peppers-delivery";

const SERVER_SNAPSHOT: DeliveryState = {
  mode: "delivery",
  pincode: "",
  isPincodeValid: null,
  orderStage: null,
};

let clientSnapshot: DeliveryState | null = null;
const listeners = new Set<() => void>();

function readStoredDelivery(): DeliveryState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return SERVER_SNAPSHOT;
    const parsed = JSON.parse(saved) as Partial<DeliveryState>;
    return {
      mode: parsed.mode === "pickup" ? "pickup" : "delivery",
      pincode: typeof parsed.pincode === "string" ? parsed.pincode : "",
      isPincodeValid:
        typeof parsed.isPincodeValid === "boolean"
          ? parsed.isPincodeValid
          : null,
      orderStage: parsed.orderStage ?? null,
    };
  } catch (e) {
    console.error("Failed to read delivery state from storage", e);
    return SERVER_SNAPSHOT;
  }
}

function writeStoredDelivery(state: DeliveryState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save delivery state to storage", e);
  }
}

function getClientSnapshot(): DeliveryState {
  if (clientSnapshot === null) {
    clientSnapshot = readStoredDelivery();
  }
  return clientSnapshot;
}

function getServerSnapshot(): DeliveryState {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updateDeliveryState(updater: (prev: DeliveryState) => DeliveryState) {
  const prev = getClientSnapshot();
  const next = updater(prev);
  clientSnapshot = next;
  writeStoredDelivery(next);
  listeners.forEach((listener) => listener());
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(
  undefined
);

// Major Indian city & Delhi NCR pincodes that are "serviceable"
const VALID_PINCODES = [
  "400001", "400002", "400003", "400051", "400076", // Mumbai
  "110001", "110002", "110003", "110017", "110051", "110070", "110076", "110092", // Delhi
  "201001", "201002", "201009", "201010", "201014", // Ghaziabad
  "201301", "201303", "201304", "201309", "201310", // Noida
  "122001", "122002", "122009", "122018",           // Gurugram
  "121001", "121002", "121004", "121006",           // Faridabad / Ballabgarh
  "560001", "560002", "560034", "560076", "560100", // Bengaluru
  "500001", "500002", "500032", "500081",           // Hyderabad
  "600001", "600002", "600028", "600100",           // Chennai
  "700001", "700002", "700019", "700064",           // Kolkata
  "411001", "411002", "411007", "411028",           // Pune
  "380001", "380006", "380015", "380052",           // Ahmedabad
  "302001", "302002", "302012", "302019",           // Jaipur
  "226001", "226010", "226020",                     // Lucknow
];

export function DeliveryProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const setMode = (mode: DeliveryMode) =>
    updateDeliveryState((prev) => ({ ...prev, mode }));
  const setPincode = (pincode: string) =>
    updateDeliveryState((prev) => ({ ...prev, pincode }));
  const setIsPincodeValid = (isPincodeValid: boolean | null) =>
    updateDeliveryState((prev) => ({ ...prev, isPincodeValid }));
  const setOrderStage = (orderStage: OrderStage) =>
    updateDeliveryState((prev) => ({ ...prev, orderStage }));

  return (
    <DeliveryContext.Provider
      value={{
        mode: state.mode,
        setMode,
        pincode: state.pincode,
        setPincode,
        isPincodeValid: state.isPincodeValid,
        setIsPincodeValid,
        orderStage: state.orderStage,
        setOrderStage,
      }}
    >
      {children}
    </DeliveryContext.Provider>
  );
}

export function useDelivery() {
  const context = useContext(DeliveryContext);
  if (context === undefined) {
    throw new Error("useDelivery must be used within a DeliveryProvider");
  }
  return context;
}

export { VALID_PINCODES };
