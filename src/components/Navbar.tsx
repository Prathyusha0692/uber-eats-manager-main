import Link from 'next/link';
import { Store, UtensilsCrossed, ClipboardList, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-green-500">
                        <div className="w-8 h-8 bg-green-500 text-black rounded-lg flex items-center justify-center">
                            <Store size={20} />
                        </div>
                        <span>Food Fuse</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
                        <Link href="/" className="hover:text-white transition-colors flex items-center gap-2">
                            <LayoutDashboard size={16} />
                            Overview
                        </Link>
                        <Link href="/orders" className="hover:text-white transition-colors flex items-center gap-2">
                            <ClipboardList size={16} />
                            Orders
                        </Link>
                        <Link href="/menu" className="hover:text-white transition-colors flex items-center gap-2">
                            <UtensilsCrossed size={16} />
                            Menu
                        </Link>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">
                        BC
                    </div>
                </div>
            </div>
        </nav>
    );
}
