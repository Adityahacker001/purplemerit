
"use client";

import {
    createContext,
    useContext,
    useRef,
    useCallback
} from "react";

import type { ReactNode } from "react";

type NavigationAction = () => void;

type NavigationGuard = (
    action: NavigationAction
) => void;

interface NavigationGuardContextType {
    registerGuard: (guard: NavigationGuard) => () => void;
    requestNavigation: (action: NavigationAction) => void;
}

const NavigationGuardContext =
    createContext<NavigationGuardContextType | null>(null);

export function NavigationGuardProvider({
    children
}: {
    children: ReactNode;
}) {

    const guardRef = useRef<NavigationGuard | null>(null);

    const registerGuard = useCallback(
        (guard: NavigationGuard) => {

            guardRef.current = guard;

            return () => {
                if (guardRef.current === guard) {
                    guardRef.current = null;
                }
            };

        }, []
    );

    const requestNavigation = useCallback(
        (action: NavigationAction) => {

            if (guardRef.current) {
                guardRef.current(action);
            } else {
                action();
            }

        }, []
    );

    return (

        <NavigationGuardContext.Provider
            value={{
                registerGuard,
                requestNavigation
            }}
        >
            {children}
        </NavigationGuardContext.Provider>

    );

}

export function useNavigationGuard() {

    const context = useContext(NavigationGuardContext);

    if (!context) {
        throw new Error(
            "useNavigationGuard must be used inside NavigationGuardProvider"
        );
    }

    return context;

}
