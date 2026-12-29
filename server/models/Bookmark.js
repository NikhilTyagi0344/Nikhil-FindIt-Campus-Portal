import mongoose from 'mongoose';

/**
 * Bookmark model linking students to saved Lost or Found items they want to monitor.
 */
const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index guarantees a user cannot bookmark the same item twice.
bookmarkSchema.index({ user: 1, item: 1 }, { unique: true });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
export default Bookmark;
