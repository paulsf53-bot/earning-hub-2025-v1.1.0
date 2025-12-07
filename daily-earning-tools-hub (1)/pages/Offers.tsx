import React from 'react';
import { motion } from 'framer-motion';
import { BLOGS } from '../constants';
import { useAdmin } from '../context/AdminContext';
import { ArrowUpRight, Flame } from 'lucide-react';

export const Offers: React.FC = () => {
    const { offers } = useAdmin();

    return (
        <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto space-y-12">
            
            <section>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Flame className="text-orange-500" /> Hot Offers
                </h2>
                {offers.length === 0 ? (
                    <div className="text-center py-20 text-gray-500 bg-white/5 rounded-2xl border border-dashed border-white/10">
                        No active offers at the moment.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {offers.map((offer, i) => (
                            <motion.div
                                key={offer.id}
                                whileHover={{ y: -5 }}
                                className="bg-glass-white border border-glass-border rounded-2xl overflow-hidden group"
                            >
                                <div className="h-32 bg-gray-800 relative">
                                    <img src={offer.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={offer.title} />
                                    {offer.tags.length > 0 && (
                                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] font-bold border border-white/20">
                                            {offer.tags[0]}
                                        </div>
                                    )}
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-lg mb-1">{offer.title}</h3>
                                    <div className="flex justify-between items-center mt-4">
                                        <span className="text-neon-aqua font-bold text-xl">{offer.payout}</span>
                                        <button className="p-2 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors">
                                            <ArrowUpRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            <section>
                 <h2 className="text-2xl font-bold mb-6">Latest from Blog</h2>
                 <div className="space-y-4">
                    {BLOGS.map((blog) => (
                        <div key={blog.id} className="flex gap-4 bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
                            <div className="w-24 h-24 rounded-lg bg-gray-700 overflow-hidden flex-shrink-0">
                                <img src={blog.image} className="w-full h-full object-cover" alt={blog.title} />
                            </div>
                            <div className="flex flex-col justify-center">
                                <span className="text-xs text-neon-purple mb-1">{blog.category}</span>
                                <h4 className="font-bold text-sm md:text-base leading-tight">{blog.title}</h4>
                                <span className="text-xs text-gray-500 mt-2">Read in 3 min</span>
                            </div>
                        </div>
                    ))}
                 </div>
            </section>
        </div>
    );
};