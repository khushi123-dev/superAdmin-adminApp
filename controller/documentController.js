const { EmployeeDocument } = require('../models');
const {  uploadDocumentSchema} = require('../middleware/validation');
const { getIo } = require('../socket');

exports.uploadDocument = async (req, res) => {
    const { error } = uploadDocumentSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const employee_id = req.params.employee_id;
        const doc_type = req.body.doc_type;
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'No file uploaded' });
        const doc_url = `/uploads/${file.filename}`;
        await EmployeeDocument.create({
            employee_id,
            doc_type,
            doc_url
        });
        getIo().emit('document:uploaded', { employee_id, doc_type, doc_url });
        res.json({ message: 'Document uploaded', doc_url });
    } catch (error) {
        console.log("error", error)
        res.status(500).json({ error: error.message });
    }
};
