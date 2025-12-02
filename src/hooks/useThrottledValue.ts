import { useEffect, useRef, useState } from "react";

type GenSetState<T> = (latestValue: T) => (currentValue: T) => T;
/**
 * A custom hook for throttling the updates to a state.
 * @template T - The type of the value whose update is being throttled.
 * @param value - The value of type T passed to the hook at each call. The latest one is saved for subsequent update.
 * @param baseCondition - The baseCondition for the interval updating the value.
 * @param coolDown? - The time in milliseconds for the intervals between updates.
 * @param genSetState? - A function that accepts the latest value and returns a state updater function.
 * @returns an object of type { currentValue: T, cancel: () => T, flush: () => T }
*/
function useThrottledValue<T = unknown>(value: T, baseCondition: boolean, coolDown?: number): { currentValue: T, cancel: () => void, flush: () => T };
function useThrottledValue<T = unknown>(value: T, baseCondition: boolean, genSetState?: GenSetState<T>): { currentValue: T, cancel: () => void, flush: () => T };
function useThrottledValue<T = unknown>(value: T, baseCondition: boolean, coolDown: number, genSetState?: GenSetState<T>): { currentValue: T, cancel: () => void, flush: () => T };
function useThrottledValue<T = unknown>(value: T, baseCondition: boolean, probablyCoolDownOrGenSetState?: number | GenSetState<T>, probablyGenSetState?: GenSetState<T>): { currentValue: T, cancel: () => void, flush: () => T } {
  let coolDown: number = 300,
    genSetState: GenSetState<T> | undefined = undefined;

  if (typeof probablyCoolDownOrGenSetState === "number") {
    coolDown = probablyCoolDownOrGenSetState;
    if (probablyGenSetState) { genSetState = probablyGenSetState };
  } else if (typeof probablyCoolDownOrGenSetState === "function") {
    genSetState = probablyCoolDownOrGenSetState;
  }
  
  const [currentValue, setCurrentValue] = useState(value),
    currentIntervalIdRef = useRef<NodeJS.Timeout>(undefined),
    valueRef = useRef(value),
    currentValueRef = useRef(currentValue),
    baseConditionRef = useRef(baseCondition);
  valueRef.current = value;
  currentValueRef.current = currentValue;
  baseConditionRef.current = baseCondition;

  useEffect(() => {
    currentIntervalIdRef.current = setInterval(() => {
      setCurrentValue(genSetState ? genSetState(valueRef.current) : valueRef.current);
      if (baseConditionRef.current) {
        clearInterval(currentIntervalIdRef.current);
        currentIntervalIdRef.current = undefined;
      }
    }, coolDown);
    return () => {
      clearInterval(currentIntervalIdRef.current);
      currentIntervalIdRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (!baseCondition && typeof currentIntervalIdRef.current === "undefined") {
      currentIntervalIdRef.current = setInterval(() => {
        setCurrentValue(genSetState ? genSetState(valueRef.current) : valueRef.current);
        if (baseCondition) {
          console.log("ENDING INTERVAL");
          clearInterval(currentIntervalIdRef.current);
          currentIntervalIdRef.current = undefined;
        }
      }, coolDown);
    }
    return;
  }, [baseCondition])

  return { currentValue, cancel: () => { clearInterval(currentIntervalIdRef.current); currentIntervalIdRef.current = undefined; }, flush: () => { clearInterval(currentIntervalIdRef.current); currentIntervalIdRef.current === undefined; return value; } };
}

export default useThrottledValue;