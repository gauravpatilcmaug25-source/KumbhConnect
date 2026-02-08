import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-neutral-200 mt-auto">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center text-white font-bold text-sm">
                            K
                        </div>
                        <span className="text-xl font-heading font-bold text-neutral-900">KumbhConnect</span>
                    </div>
                    <div className="flex space-x-6 text-sm text-neutral-500">
                        <button className="hover:text-primary transition-colors">Privacy Policy</button>
                        <button className="hover:text-primary transition-colors">Terms of Service</button>
                        <button className="hover:text-primary transition-colors">Contact</button>
                    </div>
                    <div className="text-neutral-500 text-sm">
                        © {new Date().getFullYear()} KumbhConnect. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
