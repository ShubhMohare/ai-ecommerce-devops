import { MessageCircle, ThumbsUp } from "lucide-react";

interface Blog {
  title: string;
  author: string;
  likes: number;
  comments: number;
}

const PopularBlogs = () => {
  const blogs: Blog[] = [
    {
      title: "10 Styling Tricks for Modern Frontends",
      author: "Maya Chen",
      likes: 128,
      comments: 24,
    },
    {
      title: "Why Product Descriptions Improve Conversions",
      author: "Alex Johnson",
      likes: 94,
      comments: 17,
    },
    {
      title: "Building Better E-Commerce Filters",
      author: "Samira Patel",
      likes: 156,
      comments: 31,
    },
  ];

  return (
    <div className="bg-white p-5 mx-20 mt-5 border w-92 rounded">
      <h2 className="text-xl font-bold mb-5">Popular Blogs</h2>
      <ul>
        {blogs.map((blog, index) => (
          <li key={index} className="mb-4">
            <div className="flex justify-between items-center">
              <span className="font-bold mb-2">{blog.title}</span>
            </div>
            <span className="text-gray-600">Published by {blog.author}</span>
            <div className="flex items-center mt-2">
              <MessageCircle size={16} />
              <span className="text-gray-500 mr-5 ml-1">{blog.likes}</span>
              <ThumbsUp size={16} />
              <span className="textg-ray-500 mr-2 ml-2">{blog.comments}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PopularBlogs;
