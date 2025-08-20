const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  accessCode: {
    type: String,
    required: true,
    unique: true,
    length: 6
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  mimetype: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  downloads: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Generate unique 6-digit access code
fileSchema.statics.generateAccessCode = async function() {
  let accessCode;
  let isUnique = false;
  
  while (!isUnique) {
    accessCode = Math.floor(100000 + Math.random() * 900000).toString();
    const existingFile = await this.findOne({ accessCode });
    if (!existingFile) {
      isUnique = true;
    }
  }
  
  return accessCode;
};

// Remove sensitive data from JSON output
fileSchema.methods.toJSON = function() {
  const file = this.toObject();
  delete file.path;
  return file;
};

module.exports = mongoose.model('File', fileSchema);
