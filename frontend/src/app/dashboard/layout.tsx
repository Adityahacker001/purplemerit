
import Sidebar from "@/components/layout/Sidebar";

import {
    NavigationGuardProvider
} from "@/context/NavigationGuardContext";

export default function DashboardLayout({
    children
}: {
    children: React.ReactNode;
}) {

    return (

        <NavigationGuardProvider>

            <div className="flex h-dvh w-full overflow-hidden bg-white text-[#18181B]">

                <Sidebar />

                <main className="min-w-0 flex-1 overflow-y-auto bg-white">

                    {children}

                </main>

            </div>

        </NavigationGuardProvider>

    );

}
