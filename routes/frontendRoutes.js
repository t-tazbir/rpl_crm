const express = require('express');
const jwt = require('jsonwebtoken');
const path = require('path');

const router = express.Router();
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SALES_ROLES = ['SALES_MAN', 'TEAM_LEAD'];
const CRM_ROLES = ['SALES_MAN', 'TEAM_LEAD', 'CLUSTER_HEAD', 'DD_ED'];

function currentPageUser(req) {
    try {
        const decoded = jwt.verify(req.cookies?.token, process.env.JWT_SECRET);
        return decoded.user;
    } catch (_) {
        return null;
    }
}

function servePage(file, allowedRoles = CRM_ROLES) {
    return (req, res) => {
        const user = currentPageUser(req);
        if (!user) return res.redirect(302, '/login.html');
        if (!allowedRoles.includes(user.role)) {
            return res.status(403).type('html').send('<!doctype html><title>Access denied</title><h1>Access denied</h1>');
        }
        return res.sendFile(path.join(PUBLIC_DIR, file));
    };
}

router.get('/', (req, res) => {
    const user = currentPageUser(req);
    if (!user) return res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
    if (user.role === 'SALES_MAN' || user.role === 'TEAM_LEAD') return res.redirect(302, '/todaysfollowup');
    if (user.role === 'CLUSTER_HEAD') return res.redirect(302, '/cluster-portal.html');
    if (user.role === 'DD_ED') return res.redirect(302, '/dashboard.html');
    return res.redirect(302, '/login.html');
});

router.get('/leads.html', (req, res) => res.redirect(301, '/leads'));
router.get('/leads', servePage('leads.html', SALES_ROLES));
for (const route of ['/todaysfollowup', '/staleleads', '/mytodos', '/myperform', '/myprofile']) {
    router.get(route, servePage('leads.html', SALES_ROLES));
}

const leadDetailsPage = servePage('lead-details.html', CRM_ROLES);
for (const tab of ['property', 'followups', 'activity', 'contacts']) {
    router.get(`/leads/:leadId/${tab}`, (req, res) => {
        if (!/^[A-Za-z0-9-]{1,20}$/.test(req.params.leadId)) {
            return res.status(404).type('html').send('<!doctype html><title>Lead not found</title><h1>Lead not found</h1><p><a href="/leads">Back to leads</a></p>');
        }
        return leadDetailsPage(req, res);
    });
}
router.get('/leads/:leadId', (req, res) => {
    if (!/^[A-Za-z0-9-]{1,20}$/.test(req.params.leadId)) {
        return res.status(404).type('html').send('<!doctype html><title>Lead not found</title><h1>Lead not found</h1><p><a href="/leads">Back to leads</a></p>');
    }
    return leadDetailsPage(req, res);
});

module.exports = router;
