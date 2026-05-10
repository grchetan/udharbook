// =============================================
// Contact Controller
// =============================================

const Contact = require('../models/Contact');

const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ user: req.user._id }).sort('-usageCount -createdAt');
    res.json({ success: true, contacts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Contacts load nahi hue' });
  }
};

const createContact = async (req, res) => {
  try {
    const { name, phone, email, notes } = req.body;
    
    if (!name) {
      return res.status(400).json({ success: false, message: 'Contact naam zaroori hai' });
    }

    const contact = await Contact.create({ user: req.user._id, name, phone, email, notes });
    res.status(201).json({ success: true, message: 'Contact add ho gaya!', contact });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Contact add nahi hua' });
  }
};

const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!contact) return res.status(404).json({ success: false, message: 'Contact nahi mila' });
    res.json({ success: true, contact });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Contact update nahi hua' });
  }
};

const deleteContact = async (req, res) => {
  try {
    await Contact.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Contact delete ho gaya!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Contact delete nahi hua' });
  }
};

module.exports = { getContacts, createContact, updateContact, deleteContact };
