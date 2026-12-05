
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

function MainLayout() {
    return (
        <div className="min-h-screen bg-slate-100">
            <Navbar />

            <div className="flex gap-15">
                <Sidebar />
                <main className="flex-1 min-w-0"> <Outlet /> </main>
            </div>
        </div>
    );
};

export default MainLayout;