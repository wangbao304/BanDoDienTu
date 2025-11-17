import Link from "next/link";
import { Calendar, Clock, ChevronRight, Search, Menu, X, ArrowRight, Star, User, Tag, TrendingUp, BookOpen, Heart, MessageCircle, Share2 } from "lucide-react";

export default function Home() {
  const featuredPosts = [
    {
      id: 1,
      title: "The Future of Web Design: Embracing Minimalism and Bold Colors",
      excerpt: "Explore how modern web design is evolving towards cleaner interfaces with strategic color usage that creates emotional connections.",
      author: "Sarah Chen",
      date: "Nov 15, 2024",
      readTime: "8 min read",
      category: "Design Trends",
      image: "/api/placeholder/800/400",
      featured: true
    },
    {
      id: 2,
      title: "Building Accessible React Components That Everyone Can Use",
      excerpt: "Learn practical techniques for creating React components that work seamlessly for users with diverse abilities and needs.",
      author: "Marcus Johnson",
      date: "Nov 12, 2024",
      readTime: "12 min read",
      category: "Development",
      image: "/api/placeholder/600/350"
    },
    {
      id: 3,
      title: "The Psychology of Color in User Interface Design",
      excerpt: "Understanding how color choices impact user behavior, emotions, and conversion rates in digital products.",
      author: "Elena Rodriguez",
      date: "Nov 10, 2024",
      readTime: "6 min read",
      category: "UI/UX",
      image: "/api/placeholder/600/350"
    }
  ];

  const recentPosts = [
    {
      id: 4,
      title: "Next.js 15: What's New and Why It Matters",
      excerpt: "A deep dive into the latest features and improvements in Next.js 15.",
      author: "David Kim",
      date: "Nov 8, 2024",
      readTime: "5 min read",
      category: "Technology"
    },
    {
      id: 5,
      title: "Creating Stunning Animations with CSS Grid",
      excerpt: "Master the art of combining CSS Grid with modern animation techniques.",
      author: "Anna Foster",
      date: "Nov 5, 2024",
      readTime: "7 min read",
      category: "CSS"
    },
    {
      id: 6,
      title: "The Rise of AI in Creative Industries",
      excerpt: "How artificial intelligence is transforming the way we approach creative work.",
      author: "Robert Chang",
      date: "Nov 3, 2024",
      readTime: "10 min read",
      category: "AI & Design"
    }
  ];

  const categories = [
    { name: "Design Trends", count: 24, color: "bg-orange-100 text-orange-700" },
    { name: "Development", count: 18, color: "bg-blue-100 text-blue-700" },
    { name: "UI/UX", count: 32, color: "bg-green-100 text-green-700" },
    { name: "Technology", count: 15, color: "bg-purple-100 text-purple-700" },
    { name: "AI & Design", count: 9, color: "bg-pink-100 text-pink-700" },
    { name: "CSS", count: 21, color: "bg-yellow-100 text-yellow-700" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <nav className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-xl rotate-3 group-hover:rotate-6 transition-transform"></div>
                <div className="absolute inset-0 w-10 h-10 bg-gradient-to-tr from-orange-300 to-cyan-300 rounded-xl -rotate-6 group-hover:-rotate-3 transition-transform"></div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-cyan-600 bg-clip-text text-transparent">
                BlogSpace
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              <Link href="/" className="text-gray-900 hover:text-orange-600 font-medium transition-colors">Home</Link>
              <Link href="/articles" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">Articles</Link>
              <Link href="/categories" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">Categories</Link>
              <Link href="/about" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">About</Link>
              <Link href="/contact" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">Contact</Link>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-orange-100 rounded-lg transition-colors group">
                <Search className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
              </button>
              <button className="hidden sm:block px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl">
                Subscribe
              </button>
              <button className="lg:hidden p-2 hover:bg-orange-100 rounded-lg transition-colors">
                <Menu className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-200/20 to-cyan-200/20 transform rotate-2"></div>
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-orange-100 to-cyan-100 rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-orange-600 mr-2" />
              <span className="text-sm font-medium text-gray-700">Welcome to our design journal</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight animate-slide-up text-display">
              <span className="bg-gradient-to-r from-orange-600 via-red-500 to-cyan-600 bg-clip-text text-transparent">
                Where Design
              </span>
              <br />
              <span className="text-gray-900">Meets Innovation</span>
            </h1>
            <p className="text-xl lg:text-2xl text-gray-600 mb-10 leading-relaxed max-w-3xl mx-auto animate-fade-in text-body" style={{animationDelay: '0.2s'}}>
              Explore the intersection of creativity, technology, and user experience.
              Discover insights that inspire and transform the way we think about digital design.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 animate-slide-up" style={{animationDelay: '0.4s'}}>
              <button className="group px-8 py-4 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center space-x-2">
                <span>Explore Articles</span>
                <ArrowRight className="w-5 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="group px-8 py-4 bg-white text-gray-700 font-semibold rounded-full hover:bg-gray-50 transition-all duration-300 border-2 border-gray-200 hover:border-orange-300 flex items-center space-x-2 hover:shadow-lg">
                <BookOpen className="w-5 h-4 group-hover:rotate-12 transition-transform" />
                <span>Start Reading</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 mb-20">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 animate-scale-in hover:scale-[1.02]">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="relative h-64 lg:h-auto overflow-hidden bg-gradient-to-br from-orange-200 to-cyan-200">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 bg-white/20 rounded-full backdrop-blur-sm"></div>
              </div>
              <div className="absolute top-4 left-4 px-3 py-1 bg-orange-500 text-white text-sm font-medium rounded-full">
                Featured
              </div>
            </div>
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center space-x-4 mb-4">
                <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-medium rounded-lg">
                  {featuredPosts[0].category}
                </span>
                <div className="flex items-center text-gray-500 text-sm">
                  <Clock className="w-4 h-4 mr-1" />
                  {featuredPosts[0].readTime}
                </div>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                {featuredPosts[0].title}
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                {featuredPosts[0].excerpt}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full"></div>
                  <div>
                    <p className="font-semibold text-gray-900">{featuredPosts[0].author}</p>
                    <p className="text-sm text-gray-500">{featuredPosts[0].date}</p>
                  </div>
                </div>
                <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 flex items-center space-x-2">
                  <span>Read More</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 mb-20">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Blog Posts Grid */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Latest Articles</h2>
              <button className="text-orange-600 hover:text-orange-700 font-medium flex items-center space-x-1">
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid gap-8">
              {featuredPosts.slice(1).map((post, index) => (
                <article key={post.id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group animate-slide-up hover:scale-[1.01]" style={{animationDelay: `${index * 0.1}s`}}>
                  <div className="flex flex-col sm:flex-row">
                    <div className="sm:w-1/3 h-48 sm:h-auto bg-gradient-to-br from-blue-200 to-green-200 relative overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 bg-white/20 rounded-full backdrop-blur-sm"></div>
                      </div>
                    </div>
                    <div className="sm:w-2/3 p-6 lg:p-8">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-md">
                          {post.category}
                        </span>
                        <div className="flex items-center text-gray-500 text-xs">
                          <Clock className="w-3 h-3 mr-1" />
                          {post.readTime}
                        </div>
                      </div>
                      <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-3 leading-tight group-hover:text-orange-600 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-green-400 rounded-full"></div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{post.author}</p>
                            <p className="text-xs text-gray-500">{post.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button className="text-gray-400 hover:text-red-500 transition-colors">
                            <Heart className="w-4 h-4" />
                          </button>
                          <button className="text-gray-400 hover:text-blue-500 transition-colors">
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <button className="text-gray-400 hover:text-green-500 transition-colors">
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Recent Posts */}
            <div className="mt-12">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Recent Updates</h3>
              <div className="grid gap-6">
                {recentPosts.map((post) => (
                  <article key={post.id} className="bg-white/60 backdrop-blur-sm rounded-xl p-6 hover:bg-white transition-all duration-300 border border-gray-100 hover:border-orange-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-md">
                            {post.category}
                          </span>
                          <span className="text-xs text-gray-500">{post.date}</span>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-2 hover:text-orange-600 transition-colors cursor-pointer">
                          {post.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-3">{post.excerpt}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{post.author}</span>
                          <span>•</span>
                          <span>{post.readTime}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 mt-1 group-hover:text-orange-500 transition-colors" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
              {/* About Section */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                  <User className="w-5 h-5 text-orange-500" />
                  <span>About the Author</span>
                </h3>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full"></div>
                  <div>
                    <p className="font-semibold text-gray-900">Creative Team</p>
                    <p className="text-sm text-gray-600">Design & Development</p>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mb-4">
                  We're passionate about creating beautiful, functional digital experiences that inspire and delight users around the world.
                </p>
                <button className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all">
                  Follow Us
                </button>
              </div>

              {/* Categories */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                  <Tag className="w-5 h-5 text-orange-500" />
                  <span>Categories</span>
                </h3>
                <div className="space-y-3">
                  {categories.map((category) => (
                    <div key={category.name} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${category.color}`}></div>
                        <span className="text-gray-700 group-hover:text-orange-600 transition-colors font-medium">
                          {category.name}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {category.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Newsletter */}
              <div className="bg-gradient-to-br from-orange-500 to-cyan-500 rounded-2xl p-6 text-white shadow-xl">
                <h3 className="text-xl font-bold mb-3">Stay Updated</h3>
                <p className="text-white/90 mb-6 leading-relaxed">
                  Get the latest design insights and trends delivered straight to your inbox.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Your email address"
                    className="w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm placeholder-white/70 text-white border border-white/30 focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                  <button className="w-full px-4 py-3 bg-white text-orange-600 font-semibold rounded-xl hover:bg-gray-50 transition-all transform hover:scale-105">
                    Subscribe Now
                  </button>
                </div>
                <p className="text-xs text-white/70 mt-4 text-center">
                  Join 10,000+ designers and developers
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-3 mb-6">
                <div className="relative">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-lg rotate-3"></div>
                  <div className="absolute inset-0 w-8 h-8 bg-gradient-to-tr from-orange-300 to-cyan-300 rounded-lg -rotate-6"></div>
                </div>
                <span className="text-xl font-bold">BlogSpace</span>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6">
                Where creativity meets innovation. Sharing insights that inspire and transform digital experiences.
              </p>
              <div className="flex space-x-4">
                <button className="w-10 h-10 bg-gray-800 hover:bg-orange-600 rounded-lg transition-colors flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </button>
                <button className="w-10 h-10 bg-gray-800 hover:bg-orange-600 rounded-lg transition-colors flex items-center justify-center">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="w-10 h-10 bg-gray-800 hover:bg-orange-600 rounded-lg transition-colors flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-6 text-lg">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Home</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Articles</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Categories</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">About</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Contact</a></li>
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 className="font-semibold mb-6 text-lg">Categories</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Design Trends</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Development</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">UI/UX</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Technology</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">AI & Design</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-semibold mb-6 text-lg">Resources</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Design System</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Components</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Templates</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Tutorials</a></li>
                <li><a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Newsletter</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 BlogSpace. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
