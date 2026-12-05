<?php
/**
 * Mail settings for the Sri Nandana Paradise enquiry form.
 * Fill in the SMTP mailbox (create it in Hostinger > Emails) before going live.
 * This file only returns an array, so opening it in a browser shows nothing,
 * and .htaccess blocks direct access as well.
 */
return [
    // Hostinger SMTP: smtp.hostinger.com, port 465 with 'ssl' (or 587 with 'tls')
    'smtp_host' => 'smtp.hostinger.com',
    'smtp_port' => 465,
    'smtp_secure' => 'ssl',                 // 'ssl' or 'tls'
    'smtp_user' => 'testmaildigitalnock@gmail.com',
    'smtp_pass' => 'hknh xgym mhmr oomx',

    // Sender shown on the lead email (normally the same mailbox as smtp_user)
    'from_email' => 'testmaildigitalnock@gmail.com',
    'from_name' => 'Sri Nandana Paradise Website',

    // Who receives each enquiry
    'to' => ['info@spacez.in'],
    'cc' => ['testmaildigitalnock@gmail.com'], // DigitalNock copy

    'subject' => 'New enquiry: Sri Nandana Paradise',

    // Keep a CSV backup of every lead in /leads (blocked from the web by .htaccess)
    'save_leads_csv' => true,

    // Max submissions per IP in 10 minutes
    'rate_limit' => 6,
];