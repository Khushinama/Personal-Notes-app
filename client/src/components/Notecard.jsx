import { PencilIcon, TrashIcon } from "@heroicons/react/24/solid";
import { HeartIcon } from "@heroicons/react/24/solid";

const NoteCard = ({
  note,
  onEdit,
  onDelete,
  onFavoriteToggle,
  onPinToggle,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group">
      {/* Card Header with gradient accent */}
      <div className="h-2 bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900"></div>

      <div className="p-5 sm:p-6">
        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-gray-700 transition-colors duration-200">
          {note.title}
        </h3>

        <p className="text-xs font-medium text-blue-600 mb-2">
          #{note.category}
        </p>

        {/* Content */}
        <p className="text-gray-600 text-sm sm:text-base mb-4 line-clamp-3 leading-relaxed">
          {note.content}
        </p>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-4 mt-4">
          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            {/* Timestamp or metadata could go here */}
            <span className="text-xs text-gray-400">
              {note.createdAt
                ? new Date(note.createdAt).toLocaleDateString()
                : "Today"}
            </span>

            <div className="flex items-center space-x-2">
              {/* Edit Button */}
              <button
                onClick={() => onEdit(note)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 group/btn"
                aria-label="Edit note"
              >
                <PencilIcon className="h-5 w-5 group-hover/btn:scale-110 transition-transform duration-200" />
              </button>

              {/* Delete Button */}
              <button
                onClick={() => onDelete(note._id)}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 group/btn"
                aria-label="Delete note"
              >
                <TrashIcon className="h-5 w-5 group-hover/btn:scale-110 transition-transform duration-200" />
              </button>
              {/* Favorite Button */}
              <button
                onClick={() => onFavoriteToggle(note._id, note.isFavorite)}
                className={`p-2 rounded-lg transition-all duration-200 group/btn
                    ${
                      note.isFavorite
                        ? "text-red-600 bg-red-50"
                        : "text-gray-600 hover:text-red-600 hover:bg-red-50"
                    }`}
                aria-label="Favorite note"
              >
                <HeartIcon
                  className={`h-5 w-5 transition-transform duration-200 group-hover/btn:scale-110
                     ${
                       note.isFavorite
                         ? "fill-red-600"
                         : "fill-none stroke-red-600"
                     }
                  `}
                />
              </button>

              <button onClick={() => onPinToggle(note._id)}>
                {note.isPinned ? "📌" : "📍"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
