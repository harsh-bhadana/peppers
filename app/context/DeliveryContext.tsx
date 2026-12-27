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

// Serviceable pincodes across Pepper's Pizza's 4 active states (Delhi, UP, Haryana, Uttarakhand)
const VALID_PINCODES = [
  // Delhi
  "110001", "110002", "110003", "110017", "110032", "110043", "110044", "110051",
  "110070", "110076", "110092", "110096",
  // Ghaziabad / Noida / Greater Noida (UP)
  "201001", "201002", "201009", "201010", "201011", "201012", "201014", "201015",
  "201017", "201102", "201204", "201206", "201301", "201303", "201304", "201306",
  "201307", "201309", "201310",
  // Meerut / Hapur / Bulandshahr / Muzaffarnagar / Baghpat / Shamli (UP)
  "250001", "250002", "250004", "250104", "250401", "251001", "245101", "245207",
  "245304", "203001", "203131", "203207", "247776", "250601", "250609", "250611",
  // Faridabad / Ballabgarh / Gurugram (Haryana)
  "121001", "121002", "121003", "121004", "121006", "121010", "122001", "122002",
  // Dehradun / Roorkee (Uttarakhand)
  "248001", "248002", "247667",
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
