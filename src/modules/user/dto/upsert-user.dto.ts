import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class UpsertUserDto {
  // Reject quoted local parts like "x<y"@example.de: they are valid per RFC, but nodemailer rewrites them
  // (the Reply-To would point elsewhere) and they can break out of HTML attributes in the order mail.
  @IsEmail({ blacklisted_chars: '"' })
  @IsNotEmpty()
  userMail!: string;

  @IsString()
  @IsNotEmpty()
  userName!: string;
}
