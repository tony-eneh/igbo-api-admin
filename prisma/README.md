# Guide to Self Hosting

## AWS Credentials

You must have a S3 account with public ownership allowed
![public1.png]

In the object ownership section, ACLs should be enabled with the Bucket owner preferred option selected.
![public2.png]

You must also create a directory inside your bucket with the name `audio-pronunciations`. This is where your audio data will be stored.
