import { useState } from 'react';
import { FileText, Image, Menu, Globe, CreditCard as Edit, Trash2 } from 'lucide-react';

export function ContentManager() {
  const [activeTab, setActiveTab] = useState<'pages' | 'media' | 'menus'>('pages');

  const pages = [
    { id: 1, title: 'About Us', slug: '/about', status: 'Published', lastModified: '2024-01-15' },
    { id: 2, title: 'Contact', slug: '/contact', status: 'Published', lastModified: '2024-01-10' },
    { id: 3, title: 'Privacy Policy', slug: '/privacy', status: 'Draft', lastModified: '2024-01-08' },
    { id: 4, title: 'Terms of Service', slug: '/terms', status: 'Published', lastModified: '2024-01-05' },
  ];

  const mediaFiles = [
    { id: 1, name: 'hero-banner.jpg', type: 'Image', size: '2.4 MB', uploaded: '2024-01-15' },
    { id: 2, name: 'product-catalog.pdf', type: 'Document', size: '1.8 MB', uploaded: '2024-01-12' },
    { id: 3, name: 'logo.png', type: 'Image', size: '156 KB', uploaded: '2024-01-10' },
    { id: 4, name: 'testimonial-video.mp4', type: 'Video', size: '15.2 MB', uploaded: '2024-01-08' },
  ];

  const menuItems = [
    { id: 1, label: 'Home', url: '/', order: 1, parent: null },
    { id: 2, label: 'Products', url: '/products', order: 2, parent: null },
    { id: 3, label: 'Categories', url: '/categories', order: 3, parent: 2 },
    { id: 4, label: 'About', url: '/about', order: 4, parent: null },
    { id: 5, label: 'Contact', url: '/contact', order: 5, parent: null },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Content & Pages</h1>
        <p className="text-gray-600">Manage website content, media, and navigation</p>
      </div>

      {/* Content Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pages</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pages.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Published Pages</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {pages.filter(p => p.status === 'Published').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Globe className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Media Files</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{mediaFiles.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Image className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Menu Items</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{menuItems.length}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Menu className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('pages')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'pages'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText size={20} />
              <span>Pages</span>
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'media'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Image size={20} />
              <span>Media Library</span>
            </button>
            <button
              onClick={() => setActiveTab('menus')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'menus'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Menu size={20} />
              <span>Menu Management</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'pages' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Website Pages</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Create Page
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Page Title</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">URL</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Last Modified</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pages.map((page) => (
                      <tr key={page.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{page.title}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-sm">{page.slug}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            page.status === 'Published'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {page.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{page.lastModified}</td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition">
                              <Edit size={16} />
                            </button>
                            <button className="p-2 text-red-600 hover:bg-red-50 rounded transition">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Media Library</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Upload Files
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mediaFiles.map((file) => (
                  <div key={file.id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded ${
                        file.type === 'Image' ? 'bg-blue-100' :
                        file.type === 'Video' ? 'bg-purple-100' : 'bg-gray-100'
                      }`}>
                        <Image size={20} className={
                          file.type === 'Image' ? 'text-blue-600' :
                          file.type === 'Video' ? 'text-purple-600' : 'text-gray-600'
                        } />
                      </div>
                      <button className="text-gray-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <h4 className="font-medium text-gray-900 text-sm mb-1 truncate">{file.name}</h4>
                    <p className="text-xs text-gray-600">{file.type} • {file.size}</p>
                    <p className="text-xs text-gray-500 mt-1">{file.uploaded}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'menus' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Navigation Menu</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Add Menu Item
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Label</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">URL</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Order</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Parent</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => {
                      const parent = item.parent ? menuItems.find(m => m.id === item.parent) : null;
                      return (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-gray-900">
                            {item.parent && <span className="text-gray-400 mr-2">└</span>}
                            {item.label}
                          </td>
                          <td className="py-3 px-4 text-gray-600 font-mono text-sm">{item.url}</td>
                          <td className="py-3 px-4 text-gray-600">{item.order}</td>
                          <td className="py-3 px-4 text-gray-600">{parent?.label || '-'}</td>
                          <td className="py-3 px-4">
                            <div className="flex justify-end space-x-2">
                              <button className="text-blue-600 hover:text-blue-700 text-sm">Edit</button>
                              <button className="text-red-600 hover:text-red-700 text-sm">Delete</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}